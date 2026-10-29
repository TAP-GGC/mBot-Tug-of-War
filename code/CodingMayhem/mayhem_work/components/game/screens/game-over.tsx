'use client'



import { Crown, Home, RotateCcw } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { PlayerId } from '@/lib/game/types'
import {
  resetRobotRace,
  setRobotRaceWinner,
  stopRobot,
} from '@/lib/game/robot-control'
import { useGame } from '@/lib/game/game-context'
import { useGameInput } from '@/lib/game/input'
import { ArcadeButton } from '../arcade-button'
import { DifficultyBadge } from '../difficulty-badge'
import { RobotSprite } from '../robot-sprite'
import { playGameSound } from '@/lib/game/sounds'



function StatCard({
  label,
  children,
  color,
}: {
  label: string
  children: ReactNode
  color: string
}) {
  return (
    <div className="arcade-panel flex min-w-32 flex-col items-center rounded-2xl px-5 py-3">
      <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>

      <span
        className="mt-1 font-display text-4xl tabular-nums"
        style={{ color }}
      >
        {children}
      </span>
    </div>
  )
}

export function GameOverScreen() {
  useEffect(() => {
  playGameSound('gameOver', 0.9)
  }, [])
  const { state, dispatch } = useGame()
  const session = state.session

  const [selected, setSelected] = useState<Record<PlayerId, number>>({
  1: 0,
  2: 0,
})
  const [timeLeft, setTimeLeft] = useState(15)
  const [playerChoices, setPlayerChoices] = useState<{
    1: number | null
    2: number | null
  }>({
    1: null,
    2: null,
  })

  const options = ['play-again', 'main-menu'] as const

  useEffect(() => {
  if (state.robotMode !== 'physical') return
  if (session?.mode !== 'versus') return
  if (session.winner === null) return

  const finishRace = async () => {
    try {
      await stopRobot()
      await setRobotRaceWinner(session.winner as 1 | 2)
    } catch (error) {
      console.error('Robot race finish failed:', error)
    }
  }

  void finishRace()
}, [state.robotMode, session?.mode, session?.winner])

 useEffect(() => {
  setSelected({
  1: 0,
  2: 0,
})
  setPlayerChoices({
    1: null,
    2: null,
  })
}, [])

useEffect(() => {
  if (playerChoices[1] !== null && playerChoices[1] === playerChoices[2]) {
    return
  }

  setTimeLeft(15)

  const interval = window.setInterval(() => {
    setTimeLeft((current) => Math.max(current - 1, 0))
  }, 1000)

  return () => {
    window.clearInterval(interval)
  }
}, [playerChoices])

useEffect(() => {
  if (timeLeft > 0) return

  dispatch({ type: 'QUIT_TO_MENU' })
}, [timeLeft, dispatch])

useGameInput((event) => {
  const player = event.player

  if (event.input === 'up') {
  if (playerChoices[player] !== null) return

  setSelected((current) => ({
    ...current,
    [player]: 0,
  }))
  return
}
if (event.input === 'down') {
  if (playerChoices[player] !== null) return

  setSelected((current) => ({
    ...current,
    [player]: 1,
  }))
  return
}

  if (event.input === 'cross') {
  setPlayerChoices((current) => ({
    ...current,
    [player]:
      current[player] === selected[player]
        ? null
        : selected[player],
  }))
}
})

useEffect(() => {
  const player1Choice = playerChoices[1]
  const player2Choice = playerChoices[2]

  const choice =
    session?.mode === 'solo'
      ? player1Choice
      : player1Choice !== null && player1Choice === player2Choice
        ? player1Choice
        : null

  if (choice === null) return

  const restart = async () => {
    if (choice === 0) {
      if (state.robotMode === 'physical') {
        try {
          await resetRobotRace()
        } catch (error) {
          console.error('Robot race reset failed:', error)
        }
      }

      dispatch({ type: 'RESTART_SESSION' })
    } else {
      dispatch({ type: 'QUIT_TO_MENU' })
    }
  }

  void restart()
}, [playerChoices, session?.mode, state.robotMode, dispatch])

  if (!session) return null

  const isSolo = session.mode === 'solo'
  const winner = session.winner
  const soloWon = isSolo && winner === 1

  const winnerColor =
    winner === 2 ? 'var(--secondary)' : 'var(--primary)'

  const headlineColor = isSolo
    ? soloWon
      ? 'var(--success)'
      : 'var(--danger)'
    : winnerColor

  return (
    <div className="relative z-10 flex h-[100dvh] w-full items-center justify-center overflow-hidden px-6 py-5 text-center">
      <div className="flex w-full max-w-5xl flex-col items-center animate-in fade-in zoom-in-95 duration-700">

        {/* ROBOT / CROWN */}
        <div className="mb-2">
          {isSolo ? (
            <RobotSprite
              size="md"
              mood={soloWon ? 'normal' : 'angry'}
              className={soloWon ? 'animate-bob' : 'animate-shake'}
            />
          ) : (
            <Crown
              className="size-12 animate-bob"
              style={{
                color: 'var(--accent)',
                fill: 'var(--accent)',
              }}
              aria-hidden="true"
            />
          )}
        </div>

        {/* TITLE */}
        <div className="flex flex-col items-center">
  <p
    className="mb-2 font-display text-sm uppercase tracking-[0.35em] text-muted-foreground"
  >
    Match Complete
  </p>

  <h1
    className="font-display text-glow text-6xl uppercase leading-none animate-stamp md:text-8xl"
    style={
      {
        color: headlineColor,
        '--glow-color': headlineColor,
      } as CSSProperties
    }
  >
    {isSolo
      ? soloWon
        ? 'Mayhem Conquered'
        : 'Game Over'
      : `Player ${winner ?? 1} Wins`}
  </h1>

  <p className="mt-3 max-w-xl font-display text-base uppercase tracking-wider text-foreground md:text-lg">
    {isSolo
      ? soloWon
        ? 'You kept the mBot 100% safe!'
        : 'The mBot got you!'
      : 'The mBot has been pulled across the line!'}
  </p>
</div>
        {/* STATS */}
        <div className="mt-6 flex items-stretch justify-center gap-3">
          {isSolo ? (
            <>
              <StatCard
                label="Final Score"
                color="var(--accent)"
              >
                {session.score}
              </StatCard>

              <StatCard
                label="Microgames"
                color="var(--primary)"
              >
                {session.roundsPlayed}
              </StatCard>

              <StatCard
                label="Best Streak"
                color="var(--success)"
              >
                {session.bestStreak}
              </StatCard>
            </>
          ) : (
            <div className="flex items-center gap-5">
  <div
    className={`arcade-panel min-w-40 rounded-2xl border-2 px-8 py-4 transition-all ${
      winner === 1
        ? 'border-primary bg-primary/10 shadow-[0_0_25px_var(--primary)] scale-105'
        : 'border-secondary/40 opacity-70'
    }`}
  >
    <p className="font-display text-xs uppercase tracking-[0.2em] text-primary">
      Player 1
    </p>

    <p className="mt-1 font-display text-5xl tabular-nums text-primary">
      {session.scores[1]}
    </p>
  </div>

  <div className="flex flex-col items-center">
    <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">
      Final Score
    </span>

    <span className="mt-1 font-display text-2xl text-accent">
      VS
    </span>

    <span className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
      {session.roundsPlayed} rounds
    </span>
  </div>

  <div
    className={`arcade-panel min-w-40 rounded-2xl border-2 px-8 py-4 transition-all ${
      winner === 2
        ? 'border-secondary bg-secondary/10 shadow-[0_0_25px_var(--secondary)] scale-105'
        : 'border-primary/40 opacity-70'
    }`}
  >
    <p className="font-display text-xs uppercase tracking-[0.2em] text-secondary">
      Player 2
    </p>

    <p className="mt-1 font-display text-5xl tabular-nums text-secondary">
      {session.scores[2]}
    </p>
  </div>
</div>
          )}
        </div>

        {/* DIFFICULTY */}
        <div className="mt-4">
          <DifficultyBadge difficulty={session.difficulty} />
        </div>
        <div className="mt-6 w-full max-w-3xl">
  <p className="mb-3 text-center font-display text-sm uppercase tracking-[0.3em] text-muted-foreground">
    What&apos;s Next?
  </p>

  
<div className={`grid gap-5 ${isSolo ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-2'}`}>
  {/* PLAYER 1 */}
  <div className="arcade-panel rounded-2xl border border-primary/30 p-4">
    <div className="mb-3 flex items-center justify-between">
      <span className="font-display text-sm uppercase tracking-wider text-primary">
        Player 1
      </span>

      <span
        className={`text-[10px] font-bold uppercase tracking-wider ${
          playerChoices[1] !== null
            ? 'text-success'
            : 'text-muted-foreground'
        }`}
      >
        {playerChoices[1] !== null ? '🔒 Locked In' : 'Choose'}
      </span>
    </div>

    <div className="flex flex-col gap-2">
     

<button
  type="button"
  disabled={playerChoices[1] !== null}
  onClick={() => {
    setSelected((current) => ({ ...current, 1: 0 }))
    setPlayerChoices((current) => ({ ...current, 1: 0 }))
  }}
  className={`cursor-pointer rounded-xl border-2 px-4 py-3 text-center font-display text-sm uppercase transition-all duration-150 hover:border-accent hover:bg-accent/20 hover:text-accent hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
    selected[1] === 0
      ? playerChoices[1] === 0
        ? 'border-success bg-success/15 text-success shadow-[0_0_25px_var(--success)]'
        : 'border-accent bg-accent/5 text-accent'
      : 'border-border text-muted-foreground opacity-80'
  }`}
>
  <RotateCcw className="mx-auto mb-1 size-4" />
  Try Again
</button>

<button
  type="button"
  disabled={playerChoices[1] !== null}
  onClick={() => {
    if (session?.mode === 'solo') {
      dispatch({ type: 'QUIT_TO_MENU' })
      return
    }

    setSelected((current) => ({ ...current, 1: 1 }))
    setPlayerChoices((current) => ({ ...current, 1: 1 }))
  }}
  className={`rounded-xl border-2 px-4 py-3 text-center font-display text-sm uppercase transition-all hover:border-primary hover:bg-primary/15 hover:text-primary hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
    selected[1] === 1
      ? 'border-primary bg-primary/15 text-primary scale-[1.03] shadow-[0_0_18px_var(--primary)]'
      : 'border-border text-muted-foreground opacity-70'
  }`}
>
  <Home className="mx-auto mb-1 size-4" />
  Main Menu
</button>
    </div>
  </div>

  {!isSolo && (
    <>
      {/* PLAYER 2 */}
      <div className="arcade-panel rounded-2xl border border-secondary/30 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-display text-sm uppercase tracking-wider text-secondary">
            Player 2
          </span>

          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${
              playerChoices[2] !== null
                ? 'text-success'
                : 'text-muted-foreground'
            }`}
          >
            {playerChoices[2] !== null ? '🔒 Locked In' : 'Choose'}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          
<button
  type="button"
  disabled={playerChoices[2] !== null}
  onClick={() =>
    setPlayerChoices((current) => ({ ...current, 2: 0 }))
  }
  className={`rounded-xl border-2 px-4 py-3 text-center font-display text-sm uppercase transition-all ${
    selected[2] === 0
      ? playerChoices[2] === 0
        ? 'border-success bg-success/15 text-success scale-105 shadow-[0_0_25px_var(--success)]'
        : 'border-accent bg-accent/15 text-accent scale-[1.03] shadow-[0_0_18px_var(--accent)]'
      : 'border-border text-muted-foreground opacity-50'
  }`}
>
  <RotateCcw className="mx-auto mb-1 size-4" />
  Try Again
</button>


          
<button
  type="button"
  disabled={playerChoices[2] !== null}
  onClick={() =>
    setPlayerChoices((current) => ({ ...current, 2: 1 }))
  }
  className={`rounded-xl border-2 px-4 py-3 text-center font-display text-sm uppercase transition-all ${
    selected[2] === 1
      ? 'border-primary bg-primary/15 text-primary scale-[1.03] shadow-[0_0_18px_var(--primary)]'
      : 'border-border text-muted-foreground opacity-50'
  }`}
>
  <Home className="mx-auto mb-1 size-4" />
  Main Menu
</button>

        </div>
      </div>
    </>
  )}
</div>

  <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
    ↑ ↓ Select &nbsp; • &nbsp; ✕ Confirm
  </p>
</div>

        {/* CONTROLLER HINT */}
        <div className="mt-4 flex flex-col items-center gap-2">
  <p className="font-display text-sm uppercase tracking-wider text-muted-foreground">
    Returning to Main Menu in
  </p>

  <p
    className="font-display text-3xl tabular-nums"
    style={{
      color:
        timeLeft <= 3
          ? 'var(--danger)'
          : 'var(--accent)',
    }}
  >
    {timeLeft}
  </p>

  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
    ← → Select &nbsp; • &nbsp; ✕ Confirm
  </p>
</div>
      </div>
    </div>
  )
}