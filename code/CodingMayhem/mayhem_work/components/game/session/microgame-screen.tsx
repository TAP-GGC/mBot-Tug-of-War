'use client'

import { Target } from 'lucide-react'
import type { ReactNode } from 'react'
import type { MicrogameDefinition, SessionState } from '@/lib/game/types'
import { ControllerGlyph } from '../controller-glyph'
import { GameHUD } from './game-hud'

interface MicrogameScreenProps {
  session: SessionState
  microgame: MicrogameDefinition
  remainingMs: number
  onPause: () => void
  children: ReactNode
}

export function MicrogameScreen({
  session,
  microgame,
  remainingMs,
  onPause,
  children,
}: MicrogameScreenProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[clamp(0.5rem,1vh,1rem)]">
      <GameHUD
        session={session}
        remainingMs={remainingMs}
        totalMs={microgame.timeLimit * 1000}
        onPause={onPause}
      />

      <section
        aria-label={`Microgame: ${microgame.name}`}
        className="arcade-panel stage-dots relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2rem]"
      >
        {/* Game title */}
        <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-[clamp(1rem,2vw,1.5rem)] py-[clamp(0.5rem,1vh,0.75rem)]">
          <h2 className="font-display text-lg uppercase text-accent">
            {microgame.name}
          </h2>

          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {microgame.mechanic}
          </span>
        </div>

        {/* Controller-first game viewport */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full min-h-0 w-full items-center justify-center overflow-hidden">
            <div
              className="relative flex aspect-[4/3] h-full max-h-full w-auto max-w-full flex-col overflow-hidden"
            >
              {children}
            </div>
          </div>
        </div>
      </section>

      <footer className="arcade-panel flex shrink-0 items-center justify-between gap-6 rounded-3xl px-[clamp(1rem,2vw,1.5rem)] py-[clamp(0.625rem,1vh,1rem)]">
        <div className="flex min-w-0 items-center gap-3">
          <Target
            className="size-5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="truncate text-sm text-foreground">
            <span className="mr-2 font-display text-xs uppercase text-primary">
              Objective
            </span>
            {microgame.objective}
          </p>
        </div>

        <ul
          className="flex shrink-0 items-center gap-4"
          aria-label="Controls"
        >
          {microgame.controls.map((control) => (
            <li
              key={control.input + control.label}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <ControllerGlyph input={control.input} size="sm" />
              {control.label}
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}