'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import { gameReducer, initialGameState, storedLanguage, type GameAction } from './reducer'
import { useControllerCursor, useGamepadInput } from './input'
import type { GameState } from './types'

interface GameContextValue {
  state: GameState
  dispatch: Dispatch<GameAction>
  /** True when gameplay timers should be frozen. */
  isPaused: boolean
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  /*
   * Language always boots as python on both server and client (identical
   * markup, no hydration mismatch); the persisted choice is restored
   * right after mount, same idea as the theme boot script.
   */
  const [state, dispatch] = useReducer(gameReducer, initialGameState)

  useEffect(() => {
    const stored = storedLanguage()

    if (stored !== 'python') {
      dispatch({ type: 'SET_LANGUAGE', language: stored })
    }
  }, [])

  // Keep the browser tab title in sync with the active language branding.
  useEffect(() => {
    document.title = state.language === 'java'
      ? 'Java Micro Mayhem'
      : 'Python Micro Mayhem'
  }, [state.language])

  useControllerCursor()

  useGamepadInput(
    true,
    state.screen !== 'ready',
  )
  const value = useMemo(
    () => ({
      state,
      dispatch,
      isPaused: state.overlay !== null,
    }),
    [state],
  )

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)

  if (!ctx) {
    throw new Error('useGame must be used within GameProvider')
  }

  return ctx
}