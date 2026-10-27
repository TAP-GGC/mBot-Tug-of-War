'use client'

import { useEffect, useState, useCallback } from 'react'
import { Bluetooth, Check, Play, Radio, X } from 'lucide-react'
import { useGame } from '@/lib/game/game-context'
import type { RobotMode } from '@/lib/game/types'
import {
  assignControllerToPlayer,
  clearControllerAssignments,
  getConnectedGamepads,
  getNextAvailablePlayer,
  getPlayerController,
  isControllerAssigned,
  unassignControllerFromPlayer,
} from '@/lib/game/input'
import { checkRobotConnections } from '@/lib/game/robot-connection'
import { ArcadeButton } from '../arcade-button'
import { ScreenHeader } from '../screen-header'
import { useGameInput } from '@/lib/game/input'



function Status({
  ok,
  label,
  detail,
}: {
  ok: boolean
  label: string
  detail: string
}) {
  return (
    <div className="arcade-panel flex items-center gap-3 rounded-2xl p-3">
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
          ok
            ? 'bg-success/15 text-success'
            : 'bg-danger/15 text-danger'
        }`}
      >
        {ok ? (
          <Check className="size-6" />
        ) : (
          <X className="size-6" />
        )}
      </div>

      <div className="min-w-0">
        <p className="font-display text-lg uppercase">
          {label}
        </p>

        <p className="text-sm text-muted-foreground">
          {detail}
        </p>
      </div>

      <span
        className={`ml-auto rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
          ok
            ? 'bg-success/10 text-success'
            : 'bg-danger/10 text-danger'
        }`}
      >
        {ok ? 'Ready' : 'Not Ready'}
      </span>
    </div>
  )
}

export function ReadyCheck() {
  
  const { state, dispatch } = useGame()
  const versus = state.mode === 'versus'

  const [pads, setPads] = useState<Gamepad[]>([])

  const [assignments, setAssignments] = useState<{
    1: number | null
    2: number | null
  }>({
    1: getPlayerController(1),
    2: getPlayerController(2),
  })

  const [robotStatus, setRobotStatus] = useState({
  player1: false,
  player2: false,
    })
    const [checkingRobot, setCheckingRobot] = useState(true)
  
  /*
   * TRUE  = Physical mBot required
   * FALSE = Virtual robot mode
   */
  const [usePhysicalRobot, setUsePhysicalRobot] = useState(true)


   const selectRobotMode = useCallback(
    (robotMode: RobotMode) => {
      setUsePhysicalRobot(robotMode === 'physical')
      dispatch({ type: 'SET_ROBOT_MODE', robotMode })
    },
    [dispatch],
  )

  /*
   * Start every Ready Check with a clean
   * controller assignment.
   */
  useEffect(() => {
    clearControllerAssignments()

    setAssignments({
      1: null,
      2: null,
    })
  }, [])

  /*
   * Keep the connected controller list updated.
   */
  useEffect(() => {
    const update = () => {
      setPads(getConnectedGamepads())
    }

    update()

    window.addEventListener('gamepadconnected', update)
    window.addEventListener('gamepaddisconnected', update)

    const id = window.setInterval(update, 500)

    return () => {
      window.removeEventListener('gamepadconnected', update)
      window.removeEventListener('gamepaddisconnected', update)
      window.clearInterval(id)
    }
  }, [])

  /*
   * mBot connection check.
   *
   * We still check the robot even when Virtual Robot
   * mode is selected so the UI can show whether it
   * happens to be available.
   */
  useEffect(() => {
  let cancelled = false
  let timeoutId: number | undefined

  const check = async () => {
    const controller = new AbortController()

    const abortTimeout = window.setTimeout(() => {
      controller.abort()
    }, 2000)

    try {
      const status = await checkRobotConnections(controller.signal)

      if (!cancelled) {
        setRobotStatus(status)
        setCheckingRobot(false)
      }
    } catch {
      if (!cancelled) {
        setRobotStatus({
          player1: false,
          player2: false,
        })
        setCheckingRobot(false)
      }
    } finally {
      window.clearTimeout(abortTimeout)

      if (!cancelled) {
        timeoutId = window.setTimeout(check, 2000)
      }
    }
  }

  setCheckingRobot(true)
  check()

  return () => {
    cancelled = true

    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId)
    }
  }
}, [])
  /*
   * PLAYER CLAIMING
   *
   * Unassigned controllers claim the next available
   * player when X is pressed.
   */
  useEffect(() => {
    let frame = 0

    const previousButtons: Record<number, boolean> = {}

    const checkForClaims = () => {
      const connected = getConnectedGamepads()

      connected.forEach((pad) => {
        const xPressed = Boolean(
          pad.buttons[0]?.pressed,
        )

        const wasPressed =
          previousButtons[pad.index] ?? false

        /*
         * Only react to the moment X is pressed.
         */
        if (
          xPressed &&
          !wasPressed &&
          !isControllerAssigned(pad.index)
        ) {
          const nextPlayer =
            getNextAvailablePlayer()

          /*
           * Solo only needs Player 1.
           */
          if (
            nextPlayer === null ||
            (!versus && nextPlayer === 2)
          ) {
            return
          }

          assignControllerToPlayer(
            nextPlayer,
            pad.index,
          )

          setAssignments({
            1: getPlayerController(1),
            2: getPlayerController(2),
          })
        }

        previousButtons[pad.index] = xPressed
      })

      /*
       * Remove assignments for disconnected
       * controllers.
       */
      const connectedIndexes = new Set(
        connected.map((pad) => pad.index),
      )

      const p1 = getPlayerController(1)
      const p2 = getPlayerController(2)

      if (
        p1 !== null &&
        !connectedIndexes.has(p1)
      ) {
        unassignControllerFromPlayer(1)
      }

      if (
        p2 !== null &&
        !connectedIndexes.has(p2)
      ) {
        unassignControllerFromPlayer(2)
      }

      /*
       * Keep React state synchronized with
       * the assignment manager.
       */
      setAssignments((current) => {
        const next = {
          1: getPlayerController(1),
          2: getPlayerController(2),
        }

        if (
          next[1] === current[1] &&
          next[2] === current[2]
        ) {
          return current
        }

        return next
      })

      frame = window.requestAnimationFrame(
        checkForClaims,
      )
    }

    frame = window.requestAnimationFrame(
      checkForClaims,
    )

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [versus])

 const [keyboardPlayers, setKeyboardPlayers] = useState({
  1: false,
  2: false,
})

const claimKeyboardPlayer = (player: 1 | 2) => {
  if (player === 2 && !versus) return
  if (assignments[player] !== null || keyboardPlayers[player]) return

  setKeyboardPlayers((current) => ({
    ...current,
    [player]: true,
  }))
}



const p1Ready =
  assignments[1] !== null || keyboardPlayers[1]

const p2Ready =
  assignments[2] !== null || keyboardPlayers[2]
  /*
   * Robot readiness only matters when the user
   * selected Physical mBot mode.
   */
  const robotRequirementMet =
  !usePhysicalRobot ||
  (robotStatus.player1 && (!versus || robotStatus.player2))

  const allReady =
  p1Ready &&
  (!versus || p2Ready) &&
  robotRequirementMet

 /*
   * The press that confirms the last player must not also start the game, so
   * ✕ only starts once everything has been ready for a moment.
   */
  const [startArmed, setStartArmed] = useState(false)

  useEffect(() => {
    if (!allReady) {
      setStartArmed(false)
      return
    }

    const id = window.setTimeout(() => setStartArmed(true), 500)

    return () => window.clearTimeout(id)
  }, [allReady])

  /*
   * Screen control belongs to Player 1 only, so there is
   * never confusion about whose controller navigates this
   * screen. Player 2's controller only claims their own
   * slot (handled by the raw claim loop above) — it can
   * not navigate, change robot mode, or start.
   */
  useGameInput((event) => {
    if (event.player !== 1) return

    switch (event.input) {
      case 'left':
        selectRobotMode('physical')
        break

      case 'right':
        selectRobotMode('virtual')
        break

      case 'circle':
        dispatch({ type: 'GO_TO', screen: 'briefing' })
        break

      case 'cross':
        if (allReady && startArmed && robotRequirementMet) {
          dispatch({ type: 'START_SESSION' })
        }
        break
    }
  })

  useEffect(() => {
    /*
     * Keyboard claiming only. Navigation and starting are handled
     * by useGameInput so keyboard and controller share one path.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null

      if (
        target &&
        (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA'
        )
      ) {
        return
      }

      if (allReady) {
        return
      }

      if (assignments[1] === null && !keyboardPlayers[1]) {
        claimKeyboardPlayer(1)
      } else if (
        versus &&
        assignments[2] === null &&
        !keyboardPlayers[2]
      ) {
        claimKeyboardPlayer(2)
      }
    }

  window.addEventListener('keydown', handleKeyDown)

  return () => {
    window.removeEventListener('keydown', handleKeyDown)
  }
}, [
  versus,
  allReady,
  assignments,
  keyboardPlayers,
])
  /*
   * Keep these only to determine whether a
   * controller is currently connected.
   *
   * We intentionally do NOT display pad.id.
   */
  const p1Pad =
    assignments[1] !== null
      ? pads.find(
          (pad) =>
            pad.index === assignments[1],
        )
      : null

  const p2Pad =
    assignments[2] !== null
      ? pads.find(
          (pad) =>
            pad.index === assignments[2],
        )
      : null

  /*
   * Prevent unused-variable issues while still
   * allowing the connected-state lookup above.
   */
  void p1Pad
  void p2Pad

  return (
    <div className="mx-auto flex h-dvh min-h-0 w-full max-w-5xl flex-col overflow-hidden px-4 py-3 sm:px-6 sm:py-4">
      <ScreenHeader
        step="Pre-game Check"
        title="Ready Check"
        subtitle="Connect your controllers and choose how you want to run the robot."
        onBack={() =>
          dispatch({
            type: 'GO_TO',
            screen: 'briefing',
          })
        }
      />

      <div className="mx-auto mt-3 grid w-full max-w-3xl gap-2">

        {/* PLAYER 1 */}
<button
  type="button"
  onClick={() => claimKeyboardPlayer(1)}
  className="w-full rounded-2xl text-left"
>
  <Status
    ok={p1Ready}
    label="Player 1"
    detail={
      p1Ready
        ? keyboardPlayers[1]
          ? 'Keyboard/mouse assigned to Player 1.'
          : 'Controller assigned to Player 1.'
        : 'Click here or press ✕ on a controller to join.'
    }
  />
</button>

        {/* PLAYER 2 */}
        {versus && (
          <Status
            ok={p2Ready}
            label="Player 2"
            detail={
              p2Ready
                ? 'Controller assigned to Player 2.'
                : 'Press ✕ on another controller to claim Player 2.'
            }
          />
        )}

        {/* ROBOT MODE */}
        <div className="arcade-panel rounded-2xl p-3">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
              <Radio className="size-9" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display text-base uppercase">
                Robot Mode
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Choose whether the game should use the
                physical mBot or a virtual robot.
              </p>

              <div className="mt-2 grid grid-cols-2 gap-2">
                                <button
                  type="button"
                  onClick={() => selectRobotMode('physical')}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    usePhysicalRobot
                      ? 'border-accent bg-accent/10'
                      : 'border-border bg-background/40 hover:bg-muted/40'
                  }`}
                >
                  <p className="font-display text-sm uppercase">
                    ◁ Physical mBot
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Use the real robot for movement.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectRobotMode('virtual')}
                  className={`rounded-2xl border px-4 py-4 text-left transition ${
                    !usePhysicalRobot
                      ? 'border-accent bg-accent/10'
                      : 'border-border bg-background/40 hover:bg-muted/40'
                  }`}
                >
                  <p className="font-display text-sm uppercase">
                    Virtual Robot ▷
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Run without a physical mBot.
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* mBOT STATUS */}
        <Status
  ok={usePhysicalRobot ? robotStatus.player1 : true}
  label="mBot — Player 1"
  detail={
    usePhysicalRobot
      ? checkingRobot
        ? 'Checking Player 1 mBot connection…'
        : robotStatus.player1
          ? 'Player 1 mBot is connected and ready.'
          : 'Player 1 mBot is required for Physical mode.'
      : 'Optional — Virtual Robot mode is enabled.'
  }
/>

            {versus && (
              <Status
                ok={usePhysicalRobot ? robotStatus.player2 : true}
                label="mBot — Player 2"
                detail={
                  usePhysicalRobot
                    ? checkingRobot
                      ? 'Checking Player 2 mBot connection…'
                      : robotStatus.player2
                        ? 'Player 2 mBot is connected and ready.'
                        : 'Player 2 mBot is required for Physical mode.'
                    : 'Optional — Virtual Robot mode is enabled.'
                }
              />
            )}

      </div>

      {/* CONTROLLER / ROBOT HELP */}
      <div className="mx-auto mt-2 flex max-w-3xl items-start gap-2 rounded-2xl border border-accent/30 bg-accent/5 p-2 text-xs text-muted-foreground">
        <Bluetooth className="mt-0.5 size-5 shrink-0 text-accent" />

        <p>
          Press ✕ on a controller to claim a player.
          The first controller claims Player 1. In
          Versus mode, the next unassigned controller
          claims Player 2.
          {' '}
          {usePhysicalRobot
            ? 'Physical mBot mode is enabled.'
            : 'Virtual Robot mode is enabled, so an mBot is optional.'}
        </p>
      </div>

      <div className="mt-auto flex flex-col items-center gap-2 pt-2">

      <ArcadeButton
  size="xl"
  tone="accent"
  disabled={!allReady}
  onClick={() => {
    if (allReady && robotRequirementMet) {
      dispatch({ type: 'START_SESSION' })
    }
  }}
>
  <Play className="size-5 fill-current" />
  Start Mayhem
</ArcadeButton>

        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {allReady
            ? 'Controller: ✕ to start · ◁ ▷ robot mode · ○ to go back'
            : 'Controller: ✕ to claim a player · ◁ ▷ robot mode · ○ to go back'}
        </p>

        {!allReady && (
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {versus
              ? usePhysicalRobot
                ? 'P1 + P2 + mBot required'
                : 'P1 + P2 required'
              : usePhysicalRobot
                ? 'P1 + mBot required'
                : 'P1 required'}
          </p>
        )}

      </div>
    </div>
  )
}