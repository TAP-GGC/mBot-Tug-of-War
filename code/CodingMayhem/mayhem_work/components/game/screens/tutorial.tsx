'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Clock, Gamepad2, Keyboard, Play, Target, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { generateMicrogame } from '@/lib/game/challenges'
import { useGame } from '@/lib/game/game-context'
import { useGameInput } from '@/lib/game/input'
import type { ControlInput, RoundResult } from '@/lib/game/types'
import { ArcadeButton } from '../arcade-button'
import { ControllerGlyph } from '../controller-glyph'
import { MicrogameRenderer } from '../microgames/registry'
import { RobotSprite } from '../robot-sprite'
import { ScreenHeader } from '../screen-header'

/** Set once the tutorial is finished so the menu stops nudging first-timers. */
export const TUTORIAL_DONE_KEY = 'pmm:tutorial-complete'

export function markTutorialComplete() {
  try {
    window.localStorage.setItem(TUTORIAL_DONE_KEY, '1')
  } catch {
    // Private windows and blocked site data: the tutorial still works.
  }
}

export function hasCompletedTutorial(): boolean {
  try {
    return window.localStorage.getItem(TUTORIAL_DONE_KEY) === '1'
  } catch {
    return false
  }
}

/** The four answer buttons, in the order every microgame uses them. */
const ANSWER_KEYS: { input: ControlInput; answer: string; p1: string; p2: string }[] = [
  { input: 'cross', answer: 'Answer 1', p1: '1', p2: '7' },
  { input: 'circle', answer: 'Answer 2', p1: '2', p2: '8' },
  { input: 'square', answer: 'Answer 3', p1: '3', p2: '9' },
  { input: 'triangle', answer: 'Answer 4', p1: '4', p2: '0' },
]

function Panel({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('arcade-panel rounded-3xl p-6', className)}>{children}</div>
  )
}

function StepWelcome({ languageName }: { languageName: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <RobotSprite size="lg" className="animate-bob" />
      <h2 className="font-display mt-6 text-4xl uppercase text-accent">Welcome!</h2>
      <p className="mx-auto mt-5 max-w-xl text-balance text-xl leading-relaxed text-foreground">
        This is a game about reading small pieces of {languageName} code.
      </p>
      <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
        You will get a short puzzle, pick an answer, and a real robot moves based on
        whether you got it right. You do not need to know how to code yet. Every round
        shows you the correct answer and explains why.
      </p>
    </div>
  )
}

function StepControls() {
  return (
    <div>
      <h2 className="font-display text-center text-3xl uppercase text-accent">Your Controls</h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-muted-foreground">
        Four buttons pick your four answers. A PS4 controller and the keyboard both work,
        so use whichever is in front of you.
      </p>

      <ul className="mt-8 grid gap-3">
        {ANSWER_KEYS.map(({ input, answer, p1, p2 }) => (
          <li
            key={input}
            className="flex items-center gap-4 rounded-2xl bg-surface/70 p-4 ring-1 ring-border"
          >
            <ControllerGlyph input={input} size="md" />
            <span className="font-display text-lg uppercase text-foreground">{answer}</span>
            <span className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
              <Keyboard className="size-4" aria-hidden="true" />
              Player 1: <kbd className="rounded bg-muted px-2 py-0.5 font-mono">{p1}</kbd>
              Player 2: <kbd className="rounded bg-muted px-2 py-0.5 font-mono">{p2}</kbd>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Panel className="flex items-center gap-3 p-4">
          <ControllerGlyph input="lstick" size="sm" />
          <p className="text-sm text-muted-foreground">
            Some puzzles ask you to move or aim. Use the left stick, or the arrow keys.
          </p>
        </Panel>
        <Panel className="flex items-center gap-3 p-4">
          <ControllerGlyph input="options" size="sm" />
          <p className="text-sm text-muted-foreground">
            Options pauses the game at any time. On the keyboard, press Escape.
          </p>
        </Panel>
      </div>
    </div>
  )
}

function StepGoal() {
  return (
    <div>
      <h2 className="font-display text-center text-3xl uppercase text-accent">The Goal</h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-muted-foreground">
        Your answers move the mBot. There are two ways to play.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-5">
        <Panel>
          <h3 className="font-display text-xl uppercase text-primary">Solo</h3>
          <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">
            The mBot creeps toward you. A correct answer pushes it away. A wrong answer
            lets it get closer. Keep it away from you.
          </p>
        </Panel>
        <Panel>
          <h3 className="font-display text-xl uppercase text-secondary">Two Player</h3>
          <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">
            A tug of war. You and another player answer the same puzzle, and the first
            correct answer pulls the mBot toward that player&apos;s side.
          </p>
        </Panel>
      </div>

      <Panel className="mt-5 flex items-center gap-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
          <Check className="size-6" strokeWidth={3} aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Getting one wrong is fine. Nothing ends the game early, and every round
          teaches you the answer before the next one begins.
        </p>
      </Panel>
    </div>
  )
}

function StepReadTheCard() {
  return (
    <div>
      <h2 className="font-display text-center text-3xl uppercase text-accent">
        Before Each Puzzle
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-muted-foreground">
        Every puzzle opens with a card like this. Take as long as you need: nothing
        starts until every player says they are ready.
      </p>

      <div className="mt-8 rounded-[2rem] p-6 ring-2 ring-dashed ring-accent/40">
        <div className="flex items-center justify-between">
          <span className="font-display rounded-full bg-muted px-4 py-1.5 text-xs uppercase text-muted-foreground">
            Microgame 1
          </span>
          <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs uppercase text-accent">
            <Clock className="size-3.5" aria-hidden="true" />
            30s
          </span>
        </div>
        <p className="mt-4 text-center font-display text-3xl uppercase text-accent">
          Quick Code
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-surface/70 p-4 ring-1 ring-border">
            <h3 className="font-display text-xs uppercase text-primary">Objective</h3>
            <p className="mt-2 text-sm text-foreground">What the puzzle wants you to do.</p>
          </div>
          <div className="rounded-2xl bg-surface/70 p-4 ring-1 ring-border">
            <h3 className="font-display text-xs uppercase text-secondary">How to Play</h3>
            <p className="mt-2 text-sm text-foreground">Which buttons this puzzle uses.</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <Panel className="flex items-center gap-4 p-4">
          <span className="font-display shrink-0 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Timer
          </span>
          <p className="text-sm text-muted-foreground">
            The clock at the top right is how long you get once the puzzle starts. It does
            not run while you are still reading.
          </p>
        </Panel>
        <Panel className="flex items-center gap-4 p-4">
          <ControllerGlyph input="cross" size="sm" />
          <p className="text-sm text-muted-foreground">
            When you have read the card, press <b>✕</b> to say you are ready. In Two Player,
            both players press it. Then the countdown begins.
          </p>
        </Panel>
      </div>
    </div>
  )
}

function StepPractice({
  onResolved,
  resolved,
  attempt,
  onRetry,
}: {
  onResolved: (result: RoundResult) => void
  resolved: RoundResult | null
  attempt: number
  onRetry: () => void
}) {
  // A fixed easy question so a first-timer always meets the same gentle puzzle.
  const microgame = useMemo(
    () => generateMicrogame('easy', 1000 + attempt, 'choice'),
    [attempt],
  )
  const correct = resolved?.outcome === 'success'
  const question = microgame.payload as { question?: string }

  return (
    <div>
      <h2 className="font-display text-center text-3xl uppercase text-accent">Try One</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-base text-muted-foreground">
        No timer, no score, and the robot stays still. Pick the answer you think is right.
      </p>

      <div className="mt-6 overflow-hidden rounded-[2rem] ring-1 ring-border">
        {resolved ? (
          <div className="p-8">
            <div className="flex items-center justify-center gap-4">
              <div
                className={cn(
                  'flex size-14 items-center justify-center rounded-full',
                  correct ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger',
                )}
              >
                {correct ? (
                  <Check className="size-8" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <X className="size-8" strokeWidth={3} aria-hidden="true" />
                )}
              </div>
              <p
                className={cn(
                  'font-display text-3xl uppercase',
                  correct ? 'text-success' : 'text-danger',
                )}
              >
                {correct ? 'Correct!' : 'Not quite'}
              </p>
            </div>

            {question.question && (
              <p className="mx-auto mt-6 max-w-2xl text-center text-base text-foreground">
                {question.question}
              </p>
            )}
            {resolved.correctAnswer && (
              <p className="mt-4 text-center font-display text-sm uppercase tracking-[0.12em] text-accent">
                Answer: <span className="text-foreground">{resolved.correctAnswer}</span>
              </p>
            )}
            {resolved.explanation && (
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">
                {resolved.explanation}
              </p>
            )}

            <div className="mt-8 flex justify-center">
              <ArcadeButton size="lg" tone="neutral" onClick={onRetry}>
                Try Another
              </ArcadeButton>
            </div>
          </div>
        ) : (
          <MicrogameRenderer
            key={`practice-${attempt}`}
            definition={microgame}
            mode="solo"
            active
            onResolve={onResolved}
          />
        )}
      </div>
    </div>
  )
}

function StepAfterAnswer({ languageName }: { languageName: string }) {
  return (
    <div>
      <h2 className="font-display text-center text-3xl uppercase text-accent">
        After Every Answer
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-muted-foreground">
        That feedback panel is the point of the game. Read it before moving on.
      </p>

      <div className="mt-8 grid gap-4">
        <Panel className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Target className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg uppercase text-foreground">The answer</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              You always see the correct answer, whether you got it right or wrong.
            </p>
          </div>
        </Panel>
        <Panel className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
            <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg uppercase text-foreground">The reason</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A short explanation of why that answer is right. This is how the game
              teaches you {languageName}.
            </p>
          </div>
        </Panel>
        <Panel className="flex items-start gap-4">
          <ControllerGlyph input="cross" size="md" />
          <div>
            <h3 className="font-display text-lg uppercase text-foreground">Your move</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Press ✕ when you are done reading. In Two Player, both players press it, so
              nobody gets rushed.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  )
}

function StepDone({ onPlay, onMenu }: { onPlay: () => void; onMenu: () => void }) {
  return (
    <div className="flex flex-col items-center text-center">
      <RobotSprite size="lg" className="animate-bob" />
      <h2 className="font-display mt-6 text-4xl uppercase text-success">You&apos;re Ready!</h2>
      <p className="mx-auto mt-5 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground">
        That is the whole game: read a puzzle, pick an answer, learn why. You can come back
        to this tutorial any time from the main menu.
      </p>
      <div className="mt-10 flex flex-col items-center gap-4">
        <ArcadeButton size="xl" tone="accent" onClick={onPlay} className="min-w-72">
          <Play className="size-5 fill-current" aria-hidden="true" />
          Play Now
        </ArcadeButton>
        <button
          type="button"
          onClick={onMenu}
          className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
        >
          Back to Menu
        </button>
      </div>
    </div>
  )
}

export function Tutorial() {
  const { state, dispatch } = useGame()
  const languageName = state.language === 'java' ? 'Java' : 'Python'
  const [step, setStep] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [resolved, setResolved] = useState<RoundResult | null>(null)
  /** Guards the answering button press from also advancing the step. */
  const [canAdvance, setCanAdvance] = useState(true)

  const finish = useCallback(
    (screen: 'menu' | 'mode') => {
      markTutorialComplete()
      dispatch({ type: 'GO_TO', screen })
    },
    [dispatch],
  )

  const steps = useMemo(
    () => [
      { label: 'Welcome', node: <StepWelcome languageName={languageName} /> },
      { label: 'Controls', node: <StepControls /> },
      { label: 'The goal', node: <StepGoal /> },
      { label: 'Reading a puzzle', node: <StepReadTheCard /> },
      { label: 'Practice', node: null },
      { label: 'Feedback', node: <StepAfterAnswer languageName={languageName} /> },
      { label: 'Done', node: null },
    ],
    [languageName],
  )

  const isPractice = step === 4
  const isLast = step === steps.length - 1
  /** The practice step owns the answer buttons until the player has answered. */
  const inputsBusy = isPractice && !resolved

  const next = useCallback(() => {
    setStep((current) => Math.min(steps.length - 1, current + 1))
  }, [steps.length])

  const back = useCallback(() => {
    if (step === 0) {
      dispatch({ type: 'GO_TO', screen: 'menu' })
      return
    }
    setStep((current) => Math.max(0, current - 1))
  }, [step, dispatch])

  const onResolved = useCallback((result: RoundResult) => {
    setResolved(result)
    setCanAdvance(false)
  }, [])

  const retry = useCallback(() => {
    setResolved(null)
    setAttempt((current) => current + 1)
    setCanAdvance(true)
  }, [])

  // Ignore the button press that answered the practice puzzle.
  useEffect(() => {
    if (canAdvance) return
    const id = window.setTimeout(() => setCanAdvance(true), 600)
    return () => window.clearTimeout(id)
  }, [canAdvance])

  useGameInput(
    (event) => {
      if (inputsBusy || !canAdvance) return
      if (event.input === 'cross') {
        if (isLast) finish('mode')
        else next()
      } else if (event.input === 'circle') {
        back()
      }
    },
    !inputsBusy && canAdvance,
  )

  // Enter and Space are what a keyboard player reaches for first.
  useEffect(() => {
    if (inputsBusy || !canAdvance) return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (isLast) finish('mode')
        else next()
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        back()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inputsBusy, canAdvance, isLast, next, back, finish])

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-10 py-10">
      <ScreenHeader
        step={`Tutorial · Step ${step + 1} of ${steps.length}`}
        title="How This Game Works"
        onBack={back}
      />

      <ol className="mt-6 flex justify-center gap-2" aria-label="Tutorial progress">
        {steps.map((s, i) => (
          <li
            key={s.label}
            aria-current={i === step ? 'step' : undefined}
            className={cn(
              'h-1.5 w-10 rounded-full transition-colors',
              i < step && 'bg-success',
              i === step && 'bg-accent',
              i > step && 'bg-muted',
            )}
          >
            <span className="sr-only">{s.label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex-1">
        {isPractice ? (
          <StepPractice
            onResolved={onResolved}
            resolved={resolved}
            attempt={attempt}
            onRetry={retry}
          />
        ) : isLast ? (
          <StepDone onPlay={() => finish('mode')} onMenu={() => finish('menu')} />
        ) : (
          steps[step].node
        )}
      </div>

      {!isLast && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <ArcadeButton
            size="lg"
            tone="accent"
            onClick={next}
            disabled={inputsBusy}
            className="min-w-64"
          >
            {isPractice ? 'Continue' : 'Next'}
          </ArcadeButton>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            <Gamepad2 className="size-4" aria-hidden="true" />
            {inputsBusy ? 'Answer the puzzle to continue' : 'Press ✕ or Enter to continue'}
          </p>
        </div>
      )}
    </div>
  )
}