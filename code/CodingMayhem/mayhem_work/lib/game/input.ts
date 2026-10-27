'use client'

import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import type { GameInput, PlayerId } from './types'

/**
 * In versus split-screen, each half mounts its own microgame instance and every
 * instance receives every input event. Wrapping a half in a PlayerInputScope
 * makes useGameInput deliver only that player's events to it, so a microgame
 * can never act on the other player's input.
 */
const PlayerInputScopeContext = createContext<PlayerId | null>(null)

export function PlayerInputScope({
  player,
  children,
}: {
  player: PlayerId
  children: ReactNode
}) {
  return createElement(
    PlayerInputScopeContext.Provider,
    { value: player },
    children,
  )
}

export interface GameInputEvent {
  input: GameInput
  player: PlayerId
  source?: 'keyboard' | 'button' | 'lstick' | 'dpad'
}

export const GAME_INPUT_EVENT = 'pmm:input'

/**
 * Emit an abstract game input from any source.
 */
export function emitGameInput(event: GameInputEvent) {
  // Tell the UI that the controller was just used.
  if (event.source !== 'keyboard') {
    window.dispatchEvent(new Event('controller-input'))
  }

  window.dispatchEvent(
    new CustomEvent<GameInputEvent>(
      GAME_INPUT_EVENT,
      { detail: event }
    )
  )
}

export function useControllerCursor() {
  useEffect(() => {
    const hideCursor = () => {
      document.body.style.cursor = 'none'
    }

    const showCursor = () => {
      document.body.style.cursor = 'auto'
    }

    window.addEventListener('controller-input', hideCursor)
    window.addEventListener('mousemove', showCursor)

    return () => {
      window.removeEventListener('controller-input', hideCursor)
      window.removeEventListener('mousemove', showCursor)
      document.body.style.cursor = 'auto'
    }
  }, [])
}

/**
 * Keyboard fallback for development.
 *
 * Keyboard controls remain explicitly assigned:
 *
 * P1:
 * 1 2 3 4
 * W A S D
 *
 * P2:
 * 7 8 9 0
 * Arrow keys
 */
const KEYBOARD_MAP: Record<string, GameInputEvent> = {
  '1': { input: 'cross', player: 1 },
  '2': { input: 'circle', player: 1 },
  '3': { input: 'square', player: 1 },
  '4': { input: 'triangle', player: 1 },

  w: { input: 'up', player: 1 },
  a: { input: 'left', player: 1 },
  s: { input: 'down', player: 1 },
  d: { input: 'right', player: 1 },

  '7': { input: 'cross', player: 2 },
  '8': { input: 'circle', player: 2 },
  '9': { input: 'square', player: 2 },
  '0': { input: 'triangle', player: 2 },

  arrowup: { input: 'up', player: 2 },
  arrowleft: { input: 'left', player: 2 },
  arrowdown: { input: 'down', player: 2 },
  arrowright: { input: 'right', player: 2 },

  escape: { input: 'options', player: 1 },
  p: { input: 'options', player: 1 },
}

export const KEYBOARD_HINTS = {
  p1: {
    cross: '1',
    circle: '2',
    square: '3',
    triangle: '4',
  },
  p2: {
    cross: '7',
    circle: '8',
    square: '9',
    triangle: '0',
  },
} as const

/**
 * Left-stick behaviour.
 *
 * A flick = the initial event only. Holding the stick in a direction repeats
 * it like a pressed key, without needing to flick again for every step.
 */
const STICK_THRESHOLD = 0.55
const STICK_REPEAT_DELAY_MS = 350
const STICK_REPEAT_INTERVAL_MS = 200

interface StickRepeatState {
  direction: string
  armedAt: number
  lastEmit: number
}

/**
 * Return all currently connected gamepads.
 */
export function getConnectedGamepads(): Gamepad[] {
  if (
    typeof navigator === 'undefined' ||
    !navigator.getGamepads
  ) {
    return []
  }

  return Array.from(navigator.getGamepads()).filter(
    (pad): pad is Gamepad => Boolean(pad?.connected)
  )
}

/* -------------------------------------------------------------------------- */
/* Controller assignment                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A controller assignment is identified by the browser's Gamepad index.
 *
 * Example:
 *
 * Gamepad index 2 → P1
 * Gamepad index 5 → P2
 *
 * The browser does not expose the physical USB port number,
 * so Gamepad.index is the stable identifier we can use.
 */
let playerAssignments: Record<PlayerId, number | null> = {
  1: null,
  2: null,
}

/** Gamepad.id of each player's controller, used to recognise it on reconnect. */
let playerPadIds: Record<PlayerId, string | null> = {
  1: null,
  2: null,
}

/**
 * Assign a connected controller to a player.
 *
 * A controller can only ever belong to one player, so any other slot holding
 * the same index is released first.
 */
export function assignControllerToPlayer(
  player: PlayerId,
  gamepadIndex: number
) {
  const other: PlayerId = player === 1 ? 2 : 1

  if (playerAssignments[other] === gamepadIndex) {
    playerAssignments[other] = null
    playerPadIds[other] = null
  }

  playerAssignments[player] = gamepadIndex
  playerPadIds[player] =
    getConnectedGamepads().find((pad) => pad.index === gamepadIndex)?.id ??
    null
}

export function unassignControllerFromPlayer(
  player: PlayerId
) {
  playerAssignments[player] = null
  playerPadIds[player] = null
}

/**
 * Remove all controller assignments.
 *
 * Useful when starting a new session or returning to the menu.
 */
export function clearControllerAssignments() {
  playerAssignments = {
    1: null,
    2: null,
  }
  playerPadIds = {
    1: null,
    2: null,
  }
}

/**
 * Re-bind reconnected controllers to the player they belonged to.
 *
 * A player whose assigned controller is no longer connected keeps their slot
 * (it is never handed to the other player). When an unassigned controller
 * appears while a slot is orphaned, it takes that orphaned slot — preferring
 * the slot whose original controller had the same Gamepad.id. The browser may
 * hand a reconnected pad a different index, so the index alone is not enough.
 */
export function reconcileControllerAssignments(
  pads: Gamepad[] = getConnectedGamepads(),
) {
  const connected = new Set(pads.map((pad) => pad.index))

  const orphaned = ([1, 2] as const).filter(
    (player) =>
      playerAssignments[player] !== null &&
      !connected.has(playerAssignments[player] as number),
  )

  if (orphaned.length === 0) return

  const unassigned = pads.filter(
    (pad) => !isControllerAssigned(pad.index),
  )

  for (const pad of unassigned) {
    const remaining = orphaned.filter(
      (player) =>
        playerAssignments[player] !== null &&
        !connected.has(playerAssignments[player] as number),
    )

    if (remaining.length === 0) return

    const target =
      remaining.find((player) => playerPadIds[player] === pad.id) ??
      remaining[0]

    playerAssignments[target] = pad.index
    playerPadIds[target] = pad.id
  }
}

/**
 * Get the Gamepad index currently assigned to a player.
 */
export function getPlayerController(
  player: PlayerId
): number | null {
  return playerAssignments[player]
}

/**
 * Find which player owns a particular Gamepad.
 */
export function getPlayerForController(
  gamepadIndex: number
): PlayerId | null {
  if (playerAssignments[1] === gamepadIndex) {
    return 1
  }

  if (playerAssignments[2] === gamepadIndex) {
    return 2
  }

  return null
}

/**
 * Check whether a controller is already assigned.
 */
export function isControllerAssigned(
  gamepadIndex: number
): boolean {
  return (
    playerAssignments[1] === gamepadIndex ||
    playerAssignments[2] === gamepadIndex
  )
}

/**
 * Get the first available player slot.
 */
export function getNextAvailablePlayer(): PlayerId | null {
  if (playerAssignments[1] === null) {
    return 1
  }

  if (playerAssignments[2] === null) {
    return 2
  }

  return null
}

/* -------------------------------------------------------------------------- */
/* Rumble                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Buzz a player's controller.
 *
 * Only some browser/controller combinations support haptics, so every failure
 * here is silent: the game must play exactly the same without rumble.
 */
export function rumbleController(
  player: PlayerId,
  { duration = 450, strong = 0.7, weak = 0.5 } = {},
) {
  const index = getPlayerController(player)

  if (index === null) return

  const pad = getConnectedGamepads().find(
    (candidate) => candidate.index === index,
  )

  const actuator = pad?.vibrationActuator

  if (!actuator?.playEffect) return

  try {
    void actuator
      .playEffect('dual-rumble', {
        duration,
        strongMagnitude: strong,
        weakMagnitude: weak,
      })
      .catch(() => {
        // The pad disconnected mid-effect, or the browser refused.
      })
  } catch {
    // Older browsers throw instead of rejecting.
  }
}

/* -------------------------------------------------------------------------- */
/* Gamepad input                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Polls the browser Gamepad API and translates controller input
 * into the abstract game input system.
 *
 * IMPORTANT:
 * Controller input is assigned according to playerAssignments.
 *
 * We do NOT automatically assume:
 *
 * Gamepad 0 = P1
 * Gamepad 1 = P2
 *
 * A controller must first be assigned by the Ready screen.
 */
export function useGamepadInput(
  enabled = true,
  allowUnassignedPlayerOne = false,
) {
  const previousButtons = useRef<Record<string, boolean[]>>({})
  const previousAxes = useRef<Record<string, string>>({})
  const stickRepeat = useRef<Record<string, StickRepeatState | null>>({})

  useEffect(() => {
    if (!enabled) return

    let frame = 0

    const tick = () => {
      const pads = getConnectedGamepads()

      reconcileControllerAssignments(pads)

      pads.forEach((pad) => {
        let player = getPlayerForController(pad.index)

        if (!player && allowUnassignedPlayerOne) {
          if (playerAssignments[1] === null) {
            assignControllerToPlayer(1, pad.index)
            player = 1
          }
        }

        if (!player) {
          return
        }

        const key = `${pad.index}:${pad.id}`

        const previous = previousButtons.current[key] ?? []

        const buttons = pad.buttons.map(
          (button) => Boolean(button?.pressed),
        )

        // Face buttons
        const inputs: GameInput[] = [
          'cross',
          'circle',
          'square',
          'triangle',
        ]

        inputs.forEach((input, buttonIndex) => {
          if (
            buttons[buttonIndex] &&
            !previous[buttonIndex]
          ) {
            emitGameInput({
              input,
              player,
              source: 'button',
            })
          }
        })

        // Options / Menu
        if (
          buttons[9] &&
          !previous[9]
        ) {
          emitGameInput({
            input: 'options',
            player,
            source: 'button',
          })
        }

        // Left stick
        const x = pad.axes[0] ?? 0
        const y = pad.axes[1] ?? 0

        /*
         * Resolve the stick with the dominant axis instead of a fixed
         * X-over-Y priority, so a diagonal down-right flick reliably
         * emits 'down' rather than a 'right' that can be a visual no-op
         * in menus and grids.
         */
        let stickDirection = ''

        if (Math.abs(x) >= Math.abs(y)) {
          if (Math.abs(x) >= STICK_THRESHOLD) {
            stickDirection = x < 0 ? 'left' : 'right'
          }
        } else if (Math.abs(y) >= STICK_THRESHOLD) {
          stickDirection = y < 0 ? 'up' : 'down'
        }

        const previousStickDirection =
          previousAxes.current[key] ?? ''

        if (
          stickDirection &&
          stickDirection !== previousStickDirection
        ) {
          // Initial press: emit once, arm the repeat clock.
          emitGameInput({
            input: stickDirection as GameInput,
            player,
            source: 'lstick',
          })

          stickRepeat.current[key] = {
            direction: stickDirection,
            armedAt: Date.now(),
            lastEmit: Date.now(),
          }
        } else if (
          stickDirection &&
          stickDirection === previousStickDirection
        ) {
          // Held: repeat after the initial delay, then on an interval.
          const repeat = stickRepeat.current[key]

          if (repeat) {
            const now = Date.now()

            if (
              now - repeat.armedAt >= STICK_REPEAT_DELAY_MS &&
              now - repeat.lastEmit >= STICK_REPEAT_INTERVAL_MS
            ) {
              emitGameInput({
                input: stickDirection as GameInput,
                player,
                source: 'lstick',
              })

              repeat.lastEmit = now
            }
          }
        } else {
          // Returned to the deadzone: disarm repeat.
          stickRepeat.current[key] = null
        }

        previousAxes.current[key] = stickDirection

        // D-pad
        const dpadButtons = [
          {
            index: 12,
            input: 'up' as GameInput,
          },
          {
            index: 13,
            input: 'down' as GameInput,
          },
          {
            index: 14,
            input: 'left' as GameInput,
          },
          {
            index: 15,
            input: 'right' as GameInput,
          },
        ]

        dpadButtons.forEach(({ index, input }) => {
          if (
            buttons[index] &&
            !previous[index]
          ) {
            emitGameInput({
              input,
              player,
              source: 'dpad',
            })
          }
        })

        previousButtons.current[key] = buttons
      })

      frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [enabled, allowUnassignedPlayerOne])
}


/* -------------------------------------------------------------------------- */
/* Unified game input                                                        */
/* -------------------------------------------------------------------------- */

export function useGameInput(
  handler: (event: GameInputEvent) => void,
  enabled = true
) {
  const scopedPlayer = useContext(PlayerInputScopeContext)

  const handlerRef =
    useRef(handler)

  useEffect(() => {
    handlerRef.current = (event: GameInputEvent) => {
      if (scopedPlayer !== null && event.player !== scopedPlayer) return
      handler(event)
    }
  }, [handler, scopedPlayer])

  useEffect(() => {
    if (!enabled) return

    const onKey = (
      e: KeyboardEvent
    ) => {
      if (
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return
      }

      const target =
        e.target as HTMLElement | null

      if (
        target &&
        (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA'
        )
      ) {
        return
      }

      const event =
        KEYBOARD_MAP[
          e.key.toLowerCase()
        ]

      if (!event) return

      e.preventDefault()

      handlerRef.current(event)
    }

    const onCustom = (
      e: Event
    ) => {
      handlerRef.current(
        (
          e as CustomEvent<GameInputEvent>
        ).detail
      )
    }

    window.addEventListener(
      'keydown',
      onKey
    )

    window.addEventListener(
      GAME_INPUT_EVENT,
      onCustom
    )

    return () => {
      window.removeEventListener(
        'keydown',
        onKey
      )

      window.removeEventListener(
        GAME_INPUT_EVENT,
        onCustom
      )
    }
  }, [enabled])
}
