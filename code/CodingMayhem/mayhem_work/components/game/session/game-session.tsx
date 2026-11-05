'use client'
import { Check, HelpCircle } from 'lucide-react'
import {
  checkRobotCollision,
  moveRobot,
} from '@/lib/game/robot-control'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { RULES, nextDifficultyInLadder } from '@/lib/game/config'
import { generateMicrogame } from '@/lib/game/challenges'
import { useGame } from '@/lib/game/game-context'
import { PlayerInputScope, rumbleController, useGameInput } from '@/lib/game/input'
import type { PlayerId, RoundResult, SessionState } from '@/lib/game/types'
import { usePausableTimer } from '@/lib/game/use-pausable-timer'
import { ControllerGlyph } from '../controller-glyph'
import { MicrogameRenderer } from '../microgames/registry'
import { Countdown } from './countdown'
import { FailureOverlay } from './failure-overlay'
import { MicrogameIntro } from './microgame-intro'
import { MicrogameScreen } from './microgame-screen'
import { SuccessOverlay } from './success-overlay'
import { playGameSound } from '@/lib/game/sounds'



/**
 * Microgames that draw both players in one view (one board, two cursors or two
 * side-by-side panels). Every other kind is mounted once per player in split
 * screen, each half wrapped in a PlayerInputScope.
 */
const SHARED_VERSUS_KINDS = new Set([
  'code-build',
  'bubble-blitz',
  'algorithm-arena',
])

const INTRO_PLAYERS: Record<SessionState['mode'], PlayerId[]> = {
  solo: [1],
  versus: [1, 2],
}

/**
 * The instructions stay on screen until every active player confirms they have
 * read them: X on a controller, or W (Player 1) / Up Arrow (Player 2).
 */
function IntroPhase({ session, paused, onDone }: { session: SessionState; paused: boolean; onDone: () => void }) {
  const { dispatch } = useGame()
  const players = INTRO_PLAYERS[session.mode]
  const [confirmed, setConfirmed] = useState<Partial<Record<PlayerId, boolean>>>({})
  const doneRef = useRef(false)

  const previousRound = session.mode === 'versus' ? session.previousRound : null
  const reviewing = (player: PlayerId) => Boolean(previousRound) && !session.acknowledged[player]

  const confirm = useCallback(
    (player: PlayerId) => {
      if (paused || !players.includes(player)) return
      // A player still reading last round's result acknowledges it first;
      // that never confirms or acknowledges anything for the other player.
      if (previousRound && !session.acknowledged[player]) {
        dispatch({ type: 'ACKNOWLEDGE_RESULT', player })
        return
      }
      setConfirmed((current) => (current[player] ? current : { ...current, [player]: true }))
    },
    [paused, players, previousRound, session.acknowledged, dispatch],
  )

  useGameInput((event) => {
    if (event.input === 'cross') confirm(event.player)
  }, !paused)

  useEffect(() => {
    if (paused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === 'w') confirm(1)
      else if (key === 'arrowup') confirm(2)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paused, confirm])

  const allConfirmed = players.every((player) => confirmed[player])

  useEffect(() => {
    if (allConfirmed && !doneRef.current) {
      doneRef.current = true
      onDone()
    }
  }, [allConfirmed, onDone])

  const keyHints: Record<PlayerId, string> = { 1: 'W key', 2: 'Up arrow' }
  const waitingOn = players.filter((player) => !confirmed[player])

  const status = allConfirmed
    ? 'Get ready!'
    : waitingOn.length === 1 && players.length > 1
      ? `Waiting for Player ${waitingOn[0]}…`
      : 'Read the instructions, then confirm you are ready'

  return (
    <MicrogameIntro
      microgame={session.microgame}
      round={session.round}
      footer={
        <div className="mt-8 flex flex-col items-center gap-3">
          {previousRound && players.some(reviewing) && (
            <div className="grid w-full max-w-4xl grid-cols-2 gap-4">
              {players.map((player) =>
                reviewing(player) ? (
                  <div key={player} className="flex flex-col gap-2">
                    <p className="text-center font-display text-[11px] uppercase tracking-[0.2em] text-accent">
                      Last round
                    </p>
                    <PlayerResultCard
                      player={player}
                      result={previousRound.results[player]}
                      roundWinner={previousRound.roundWinner}
                    />
                  </div>
                ) : (
                  <div key={player} aria-hidden="true" />
                ),
              )}
            </div>
          )}

          <p className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {status}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {players.map((player) => (
              <button
                key={player}
                type="button"
                onClick={() => confirm(player)}
                disabled={Boolean(confirmed[player])}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-5 py-3 font-display text-sm uppercase ring-2 transition',
                  confirmed[player]
                    ? 'bg-success/15 text-success ring-success'
                    : 'bg-card text-foreground ring-accent hover:bg-accent/10',
                )}
              >
                {confirmed[player] ? (
                  <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <ControllerGlyph input="cross" size="sm" />
                )}
                <span>
                  {session.mode === 'versus' ? `Player ${player}` : 'Ready'}
                  {confirmed[player]
                    ? ': Ready'
                    : reviewing(player)
                      ? ': Continue'
                      : ` · or ${keyHints[player]}`}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-1 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'OPEN_OVERLAY', overlay: 'help' })}
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
            >
              <HelpCircle className="size-4" aria-hidden="true" />
              Review controls
            </button>
            {session.round === 1 && !allConfirmed && (
              <p className="text-xs text-muted-foreground">
                Take your time — nothing starts until everyone is ready.
              </p>
            )}
          </div>
        </div>
      }
    />
  )
}

function ResultTimer({ paused, onDone }: { paused: boolean; onDone: () => void }) {
  usePausableTimer(RULES.resultMs, paused, onDone)
  return null
}

function MatchTimer({
  paused,
  onDone,
}: {
  paused: boolean
  onDone: () => void
}) {
  const remaining = usePausableTimer(
    RULES.matchDurationMs,
    paused,
    onDone,
  )

  const totalSeconds = Math.ceil(remaining / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return (
    <div className="flex shrink-0 justify-center">
      <p
        className="rounded-full bg-card/80 px-4 py-1 font-display text-sm tabular-nums tracking-[0.15em] text-muted-foreground ring-1 ring-border"
        aria-label={`Match time remaining: ${minutes} minutes ${seconds} seconds`}
      >
        {minutes}:{seconds.toString().padStart(2, '0')}
      </p>
    </div>
  )
}

function PlayerResultCard({
  player,
  result,
  roundWinner = null,
}: {
  player: PlayerId
  result?: RoundResult
  roundWinner?: PlayerId | null
}) {
  if (!result) {
    const beatenBy = roundWinner && roundWinner !== player ? roundWinner : null
    return (
      <div className="rounded-2xl border border-border bg-card/90 p-5">
        <p className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">Player {player}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {beatenBy ? `Player ${beatenBy} solved it first.` : 'No result recorded.'}
        </p>
      </div>
    )
  }
  const success = result.outcome === 'success'
  const timeout = result.outcome === 'timeout'
  return (
    <div className={cn('rounded-2xl border-2 bg-card/95 p-5 shadow-xl', success ? 'border-success/60' : 'border-danger/60')}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm uppercase tracking-[0.18em]">Player {player}</p>
        <span className={cn('rounded-full px-3 py-1 font-display text-xs uppercase', success ? 'bg-success text-on-color' : 'bg-danger text-on-color')}>
          {success ? 'Correct' : timeout ? 'Time Out' : 'Wrong'}
        </span>
      </div>
      {!success && result.correctAnswer && (
        <p className="mt-4 font-display text-sm uppercase tracking-[0.12em] text-accent">
          Correct answer: <span className="text-foreground">{result.correctAnswer}</span>
        </p>
      )}
      {success && result.correctAnswer && <p className="mt-3 font-display text-sm uppercase tracking-[0.12em] text-accent">Answer: <span className="text-foreground">{result.correctAnswer}</span></p>}
      {result.explanation && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{result.explanation}</p>}
    </div>
  )
}

function VersusResultOverlay({ session }: { session: SessionState }) {
  const { dispatch } = useGame()
  useGameInput((event) => {
  if (event.input !== 'cross') return

  dispatch({
    type: 'ACKNOWLEDGE_RESULT',
    player: event.player,
  })
}, true)
  const p1 = session.roundResults[1]
  const p2 = session.roundResults[2]
  const pending = ([1, 2] as const).filter((player) => !session.acknowledged[player])
  const headline = session.roundWinner ? `PLAYER ${session.roundWinner} WINS THE ROUND` : 'NOBODY SCORES'

  return (
    <div className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-background/55 backdrop-blur-[2px]" />
      <div className="relative mb-[40vh] w-full max-w-5xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[2rem] border border-border/80 bg-card/95 p-5 sm:p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="text-center">
          <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">Round Result</p>
          <h2 className="mt-2 font-display text-4xl uppercase">{headline}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {session.isOver
              ? `First to ${RULES.versus.winScore}: ${session.scores[1]} – ${session.scores[2]}`
              : 'Each player continues when ready. Your result stays up until you press continue.'}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5">
          <PlayerResultCard player={1} result={p1} roundWinner={session.roundWinner} />
          <PlayerResultCard player={2} result={p2} roundWinner={session.roundWinner} />
        </div>
        <div className="mt-6 flex justify-center gap-3">
          {pending.map((player) => (
            <button key={player} type="button" onClick={() => dispatch({ type: 'ACKNOWLEDGE_RESULT', player })} className="rounded-xl bg-card px-5 py-3 font-display text-sm uppercase text-foreground ring-2 ring-accent hover:bg-accent/10">
              Player {player}: Continue
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function SoloContinueInput() {
  const { dispatch } = useGame()
  useGameInput((event) => {
    if (event.input === 'cross') dispatch({ type: 'ACKNOWLEDGE_RESULT', player: 1 })
  }, true)
  return null
}

function ResultOverlay({ session }: { session: SessionState }) {
  const { dispatch } = useGame()
const last = session.lastRound

const previousResult = useRef<string | null>(null)

useEffect(() => {
  if (!last) {
    previousResult.current = null
    return
  }

  const resultKey = `${last.outcome}-${session.stage}-${session.stageProgress}`

  if (previousResult.current === resultKey) return
  previousResult.current = resultKey

  if (last.outcome === 'success') {
    if (session.robotMode === 'virtual' && session.stageProgress >= 8) {
      playGameSound('stageClear', 0.9)
    } else {
      playGameSound('correct', 0.75)
    }
  } else if (last.outcome === 'timeout') {
    playGameSound('timeout', 0.8)
  } else {
    playGameSound('wrong', 0.75)
  }
}, [last, session.stage, session.stageProgress, session.robotMode])

if (!last) return null
  const isSolo = session.mode === 'solo'
  if (!isSolo) return <VersusResultOverlay session={session} />
if (last.outcome === 'success') {
  const isVirtualSolo = session.robotMode === 'virtual'
  const stageComplete = isVirtualSolo && session.stageProgress >= 8

  if (stageComplete) {
    // Mirror the reducer: climb from the CURRENT difficulty so any starting
    // difficulty advances correctly on stage clear.
    const nextDifficulty = nextDifficultyInLadder(session.difficulty)

    return (
      <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-background/90 p-6 backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-3xl border-2 border-accent bg-card p-8 text-center shadow-2xl">
          <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-accent">
            Stage {session.stage} Complete
          </p>

          <h2 className="mt-4 font-display text-5xl font-black uppercase tracking-wide">
            Stage Clear!
          </h2>

          <p className="mt-4 text-muted-foreground">
            You answered 8 questions correctly.
          </p>

          <div className="mt-6 rounded-2xl bg-muted/60 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Next Stage
            </p>
            <p className="mt-2 font-display text-2xl font-bold uppercase">
              Stage {session.stage + 1} · {nextDifficulty}
            </p>
          </div>

          <p className="mt-6 text-xs uppercase tracking-widest text-muted-foreground">
            Get ready for the next challenge…
          </p>
        </div>
      </div>
    )
  }

  return (
    <SuccessOverlay
      player={undefined}
      action="Push!"
      explanation={last.explanation}
    />
  )
}
  const pending: PlayerId[] = session.acknowledged[1] ? [] : [1]
  return (
    <>
      <SoloContinueInput />
      <FailureOverlay title={last.outcome === 'timeout' ? "Time's Up!" : 'Wrong!'} message="mBot moves closer" explanation={last.explanation} correctAnswer={last.correctAnswer} />
      <div className="pointer-events-auto absolute bottom-5 left-1/2 z-40 -translate-x-1/2">
        {pending.map((player) => (
          <button key={player} type="button" onClick={() => dispatch({ type: 'ACKNOWLEDGE_RESULT', player })} className="rounded-xl bg-card px-5 py-3 font-display text-sm uppercase text-foreground ring-2 ring-accent hover:bg-accent/10">
            Continue
          </button>
        ))}
      </div>
    </>
  )
}

function PlayPhase({ session, paused }: { session: SessionState; paused: boolean }) {
  const { dispatch } = useGame()
  const isPlaying = session.phase === 'playing'
  const sharedVersus = SHARED_VERSUS_KINDS.has(session.microgame.kind)
  const player2Microgame = useMemo(() => {
  if (session.mode !== 'versus') return session.microgame

  const family =
    session.microgame.kind === 'bubble-blitz'
      ? 'bubble'
      : session.microgame.kind === 'quick-choice'
        ? 'choice'
        : session.microgame.kind === 'match-pairs'
          ? 'match'
          : session.microgame.kind === 'dodge-code'
            ? 'dodge'
            : session.microgame.kind === 'boolean-blitz'
              ? 'boolean'
              : session.microgame.kind === 'loop-lab'
                ? 'loop'
                : session.microgame.kind === 'function-forge'
                  ? 'function'
                  : session.microgame.kind === 'complexity-crash'
                    ? 'complexity'
                      : session.microgame.kind === 'bug-hunt'
                        ? 'bug'
                        : session.microgame.kind === 'code-build'
                          ? 'build'
                          : session.microgame.kind === 'loop-count'
                            ? 'loop-count'
                            : session.microgame.kind === 'algorithm-arena'
                              ? 'algorithm'
                              : null

  if (!family) return session.microgame

  return {
   ...generateMicrogame(
  session.difficulty,
  session.round * 100 + 2,
  family,
  session.language,
),
    timeLimit: session.microgame.timeLimit,
  }
}, [
  session.mode,
  session.difficulty,
  session.round,
  session.microgame,
])
  const resolve = useCallback((result: RoundResult) => {
    if (session.phase !== 'playing') return
    dispatch({ type: 'RESOLVE_ROUND', result })
  }, [dispatch, session.phase])

  const remaining = usePausableTimer(session.microgame.timeLimit * 1000, paused || !isPlaying, () => {
    // Loop Count and Algorithm Arena own their internal question timers so they can
    // grade the hidden input count instead of being marked as a generic timeout.
    if (
  session.microgame.kind === 'loop-count' ||
  session.microgame.kind === 'algorithm-arena'
) return
    if (session.mode === 'versus') {
      if (!session.roundResults[1]) resolve({ outcome: 'timeout', player: 1, explanation: 'Player 1 did not answer before the timer expired.', correctAnswer: 'Time expired.' })
      if (!session.roundResults[2]) resolve({ outcome: 'timeout', player: 2, explanation: 'Player 2 did not answer before the timer expired.', correctAnswer: 'Time expired.' })
    } else {
      resolve({ outcome: 'timeout', explanation: 'Time expired before you answered.', correctAnswer: 'Time expired.' })
    }
  })
 /*
   * Buzz every active player's controller once, when the clock drops to the
   * warning threshold. Both refs reset with the round, because PlayPhase is
   * remounted on each new microgame.
   */
  const armedRef = useRef(false)
  const warnedRef = useRef(false)

  useEffect(() => {
    if (!isPlaying || paused) return

    // Only arm once the timer has been seen above the threshold, so a
    // microgame shorter than the warning never fires it immediately.
    if (remaining > RULES.warnAtMs) {
      armedRef.current = true
      return
    }

    if (!armedRef.current || warnedRef.current) return

    warnedRef.current = true
    INTRO_PLAYERS[session.mode].forEach((player) => rumbleController(player))
  }, [remaining, isPlaying, paused, session.mode])
  const failed = session.phase === 'result' && session.lastRound?.outcome !== 'success'

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', failed && 'animate-shake')}>
      <MicrogameScreen session={session} microgame={session.microgame} remainingMs={remaining} onPause={() => dispatch({ type: 'OPEN_OVERLAY', overlay: 'pause' })}>
        {session.mode === 'versus' ? (
          sharedVersus ? (
            <MicrogameRenderer definition={session.microgame} mode="versus" active={isPlaying && !paused} onResolve={resolve} />
          ) : (
            <div className="grid min-h-0 flex-1 grid-cols-2 divide-x divide-border/70">
              <div className="flex min-w-0 min-h-0 flex-col">
                <PlayerInputScope player={1}>
                  <MicrogameRenderer definition={session.microgame} mode="versus" player={1} active={isPlaying && !paused && !session.roundResults[1]} onResolve={resolve} />
                </PlayerInputScope>
              </div>
              <div className="flex min-w-0 min-h-0 flex-col">
                <PlayerInputScope player={2}>
                  <MicrogameRenderer definition={player2Microgame} mode="versus" player={2} active={isPlaying && !paused && !session.roundResults[2]} onResolve={resolve} />
                </PlayerInputScope>
              </div>
            </div>
          )
        ) : (
          <MicrogameRenderer definition={session.microgame} mode="solo" active={isPlaying && !paused} onResolve={resolve} />
        )}

        {session.phase === 'result' && (
          <>
            <ResultOverlay session={session} />
            {session.mode === 'solo' && session.lastRound?.outcome === 'success' && (
              <ResultTimer paused={paused} onDone={() => dispatch({ type: 'ACKNOWLEDGE_RESULT', player: 1 })} />
            )}
          </>
        )}
      </MicrogameScreen>
    </div>
  )
}

export function GameSession() {
  const { state, dispatch, isPaused } = useGame()
  const session = state.session

  const lastRobotCommand = useRef<string | null>(null)

  useEffect(() => {
    if (!session) return
    if (session.robotMode !== 'physical') return
    if (session.phase !== 'result') return
    if (!session.lastRound) return

    const commandKey = `${session.id}-${session.round}`

    // Prevent React re-renders from sending the same command twice.
    if (lastRobotCommand.current === commandKey) return
    lastRobotCommand.current = commandKey

    // SOLO MODE
    if (session.mode === 'solo') {
      if (session.lastRound.outcome === 'success') {
        void moveRobot(1, 'forward')
      }

      return
    }

    // VERSUS MODE
    // Winner moves forward; 
    // VERSUS MODE
    // Winner moves forward. Loser stays where they are.
    if (session.roundWinner === 1) {
      void moveRobot(1, 'forward')
    } else if (session.roundWinner === 2) {
      void moveRobot(2, 'forward')
    }
  }, [session])

    useEffect(() => {
    if (!session) return
    if (session.robotMode !== 'physical') return
    if (session.mode !== 'versus') return
    if (session.isOver) return
    

    let cancelled = false

    const checkCollision = async () => {
      try {
        const result = await checkRobotCollision()

        if (cancelled) return

        if (result.collision && result.winner !== null) {
          dispatch({
            type: 'ROBOT_COLLISION',
            winner: result.winner,
          })
        }
      } catch (error) {
        console.error('Robot collision check failed:', error)
      }
    }

    const interval = window.setInterval(checkCollision, 200)

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [session, dispatch])



  useGameInput(
    (event) => {
      if (state.overlay !== null) return

      if (event.input === 'options') {
        dispatch({
          type: 'OPEN_OVERLAY',
          overlay: 'pause',
        })
      }
    },
    state.overlay === null,
  )

  if (!session) return null

  const roundKey = `${session.id}-${session.round}`

  return (
    <div className="relative z-10 mx-auto flex h-dvh min-h-0 w-full max-w-[1600px] flex-col overflow-hidden px-[clamp(0.75rem,2vw,2rem)] py-[clamp(0.375rem,1vh,0.75rem)] pointer-events-auto">
      {session.mode === 'versus' &&
        session.matchStartedAt !== null &&
        !session.isOver && (
          <MatchTimer
            key={session.id}
            paused={isPaused}
            onDone={() => dispatch({ type: 'MATCH_TIMEOUT' })}
          />
        )}

      {session.phase === 'intro' && (
        <IntroPhase
          key={`${roundKey}-intro`}
          session={session}
          paused={isPaused}
          onDone={() =>
            dispatch({
              type: 'SET_PHASE',
              phase: 'countdown',
            })
          }
        />
      )}

      {session.phase === 'countdown' && (
        <MicrogameIntro
          key={`${roundKey}-countdown`}
          microgame={session.microgame}
          round={session.round}
          dimmed
        >
          <Countdown
            paused={isPaused}
            onComplete={() =>
              dispatch({
                type: 'SET_PHASE',
                phase: 'playing',
              })
            }
          />
        </MicrogameIntro>
      )}

      {(session.phase === 'playing' || session.phase === 'result') && (
        <PlayPhase
          key={`${roundKey}-play`}
          session={session}
          paused={isPaused}
        />
      )}
    </div>
  )
}