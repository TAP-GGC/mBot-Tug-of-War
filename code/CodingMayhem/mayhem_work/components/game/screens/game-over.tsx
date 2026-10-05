'use client'

import { Crown, Home, RotateCcw } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useGame } from '@/lib/game/game-context'
import { useGameInput } from '@/lib/game/input'
import { ArcadeButton } from '../arcade-button'
import { DifficultyBadge } from '../difficulty-badge'
import { RobotSprite } from '../robot-sprite'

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
  const { state, dispatch } = useGame()
  const session = state.session

  const [selected, setSelected] = useState(0)

  const options = ['play-again', 'main-menu'] as const

  useEffect(() => {
    setSelected(0)
  }, [])

   useGameInput(
    (event) => {
      if (event.player !== 1) return

      if (event.input === 'left') {
        setSelected(0)
        return
      }

      if (event.input === 'right') {
        setSelected(1)
        return
      }

      if (event.input === 'cross') {
        const choice = options[selected]

        if (choice === 'play-again') {
          dispatch({ type: 'RESTART_SESSION' })
        } else {
          dispatch({ type: 'QUIT_TO_MENU' })
        }
      }
    },
    true,
  )

  if (!session) return null

  const isSolo = session.mode === 'solo'
  const winner = session.winner

  const winnerColor =
    winner === 2 ? 'var(--secondary)' : 'var(--primary)'

  const headlineColor = isSolo
    ? 'var(--danger)'
    : winnerColor

  return (
    <div className="relative z-10 flex h-[100dvh] w-full items-center justify-center overflow-hidden px-6 py-5 text-center">
      <div className="flex w-full max-w-5xl flex-col items-center">

        {/* ROBOT / CROWN */}
        <div className="mb-2">
          {isSolo ? (
            <RobotSprite
              size="md"
              mood="angry"
              className="animate-shake"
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
        <h1
          className="font-display text-glow text-6xl uppercase leading-none animate-stamp md:text-7xl"
          style={
            {
              color: headlineColor,
              '--glow-color': headlineColor,
            } as CSSProperties
          }
        >
          {isSolo ? 'Game Over' : `Player ${winner ?? 1} Wins`}
        </h1>

        <p className="mt-2 font-display text-lg uppercase text-foreground">
          {isSolo
            ? 'The mBot got you!'
            : 'The mBot has been pulled across the line!'}
        </p>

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
            <>
              <StatCard
                label="Player 1"
                color="var(--primary)"
              >
                {session.scores[1]}
              </StatCard>

              <StatCard
                label="Player 2"
                color="var(--secondary)"
              >
                {session.scores[2]}
              </StatCard>

              <StatCard
                label="Rounds"
                color="var(--accent)"
              >
                {session.roundsPlayed}
              </StatCard>
            </>
          )}
        </div>

        {/* DIFFICULTY */}
        <div className="mt-4">
          <DifficultyBadge difficulty={session.difficulty} />
        </div>

        {/* ACTIONS */}
        <div className="mt-6 flex gap-4">
          <ArcadeButton
            size="lg"
            tone="accent"
            className={
              selected === 0
                ? 'scale-105 ring-4 ring-accent/50'
                : 'opacity-75'
            }
            onClick={() => dispatch({ type: 'RESTART_SESSION' })}
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            Play Again
          </ArcadeButton>

          <ArcadeButton
            size="lg"
            tone="neutral"
            className={
              selected === 1
                ? 'scale-105 ring-4 ring-primary/50'
                : 'opacity-75'
            }
            onClick={() => dispatch({ type: 'QUIT_TO_MENU' })}
          >
            <Home className="size-5" aria-hidden="true" />
            Main Menu
          </ArcadeButton>
        </div>

        {/* CONTROLLER HINT */}
        <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          ↑ ↓ Select &nbsp; • &nbsp; ✕ Confirm
        </p>
      </div>
    </div>
  )
}