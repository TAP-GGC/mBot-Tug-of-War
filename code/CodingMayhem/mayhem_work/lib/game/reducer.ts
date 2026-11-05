import { RULES, nextDifficultyInLadder, stageForDifficulty } from './config'
import { getNextMicrogame } from './microgame-source'
import { generateMicrogame } from './challenges'
import { setRobotColor } from './robot-connection'
import type {
  CodingLanguage,
  Difficulty,
  GameMode,
  GameState,
  MicrogameDefinition,
  Overlay,
  RobotMode,
  RoundResult,
  Screen,
  SessionPhase,
  SessionState,
  PlayerId,
} from './types'


export type GameAction =
  | { type: 'GO_TO'; screen: Screen }
  | { type: 'SELECT_MODE'; mode: GameMode }
  | { type: 'SELECT_DIFFICULTY'; difficulty: Difficulty }
  | { type: 'SET_ROBOT_MODE'; robotMode: RobotMode }
  | { type: 'SET_LANGUAGE'; language: CodingLanguage }
  | { type: 'START_SESSION' }
  | { type: 'RESTART_SESSION' }
  | { type: 'SET_DEV_CONTROLLER_READY'; value: boolean }
  | {
      type: 'START_DEV_SESSION'
      difficulty: Difficulty
      mode: GameMode
      serial: number
      family: string
    }
  | { type: 'ACKNOWLEDGE_RESULT'; player: PlayerId }
  | { type: 'SET_PHASE'; phase: SessionPhase }
  | { type: 'RESOLVE_ROUND'; result: RoundResult }
  | { type: 'NEXT_ROUND' }
  | { type: 'MATCH_TIMEOUT' }
  | { type: 'ROBOT_COLLISION'; winner: PlayerId }
  | { type: 'OPEN_OVERLAY'; overlay: Exclude<Overlay, null> }
  | { type: 'CLOSE_OVERLAY' }
  | { type: 'QUIT_TO_MENU' }

export const initialGameState: GameState = {
  screen: 'menu',
  overlay: null,
  mode: null,
  difficulty: null,
  robotMode: 'physical',
  language: 'python',
  session: null,
  isDevSession: false,
  devControllerReady: false,
}

/** localStorage key for the last chosen coding language. */
export const LANGUAGE_STORAGE_KEY = 'pmm:language'

export function storedLanguage(): CodingLanguage {
  if (typeof window === 'undefined') return 'python'

  try {
    const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)

    return value === 'java' || value === 'python' ? value : 'python'
  } catch {
    return 'python'
  }
}

function newSessionId() {
  return Math.random().toString(36).slice(2)
}

function freshSession(
  mode: GameMode,
  difficulty: Difficulty,
  robotMode: RobotMode,
  language: CodingLanguage,
  microgame: MicrogameDefinition,
): SessionState {
  return {
    id: newSessionId(),
    matchStartedAt: null,
    mode,
    difficulty,
    language,
    round: 1,
    phase: 'intro',
    microgame,
    score: 0,
    roundsPlayed: 0,
    streak: 0,
    bestStreak: 0,
    // Solo Virtual stage numbers track the difficulty ladder, so a session
    // started at medium already plays stage 2.
    stage: stageForDifficulty(difficulty),
    stageProgress: 0,
    health: 100,
    robot: mode === 'solo' ? RULES.solo.startDistance : 0,
    scores: { 1: 0, 2: 0 },
    roundResults: {},
    roundWinner: null,
    previousRound: null,
    acknowledged: {},
    lastRound: null,
    winner: null,
    pendingRobotWinner: null,
    isOver: false,
    history: [microgame.id],
    robotMode,
  }
}

function createSession(mode: GameMode, difficulty: Difficulty, robotMode: RobotMode, language: CodingLanguage): SessionState {
  return freshSession(mode, difficulty, robotMode, language, getNextMicrogame(difficulty, [], language))
}

function createDevSession(
  mode: GameMode,
  difficulty: Difficulty,
  robotMode: RobotMode,
  language: CodingLanguage,
  serial: number,
  family: string,
): SessionState {
  const microgame = generateMicrogame(
    difficulty,
    serial,
    family as Parameters<typeof generateMicrogame>[2],
    language,
  )
  return freshSession(mode, difficulty, robotMode, language, microgame)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}


function resolveSoloRound(session: SessionState, result: RoundResult): SessionState {
  const robotBefore = session.robot
  const success = result.outcome === 'success'
  const virtualSolo = session.robotMode === 'virtual'

  const robot = success
    ? clamp(robotBefore + RULES.solo.push, 0, 100)
    : clamp(robotBefore - RULES.solo.pull, 0, 100)

  const streak = success ? session.streak + 1 : 0

  // Virtual Solo tracks stage progress and health separately.
  const stageProgress = virtualSolo
    ? session.stageProgress + (success ? 1 : 0)
    : session.stageProgress

  const health = virtualSolo
    ? Math.max(0, session.health - (success ? 0 : 25))
    : session.health

  const stageComplete = virtualSolo && stageProgress >= 8
  const won = !virtualSolo && robot >= 100
  const isOver = virtualSolo
    ? health <= 0
    : won || robot <= 0

  return {
    ...session,
    phase: 'result',
    roundsPlayed: session.roundsPlayed + 1,
    score: success ? session.score + 1 : session.score,
    streak,
    bestStreak: Math.max(session.bestStreak, streak),
    stageProgress,
    health,
    robot,
    lastRound: { ...result, robotBefore, robotAfter: robot },
    acknowledged: {},
    winner: won ? 1 : session.winner,
    isOver,
  }
}

/**
 * Versus rounds are a race: the first correct answer wins the round
 * immediately. A wrong answer or timeout only knocks out that player; the
 * round ends with no winner once both players are out.
 */
function finishVersusRound(
  session: SessionState,
  roundResults: Partial<Record<PlayerId, RoundResult>>,
  roundWinner: PlayerId | null,
): SessionState {
  const robotBefore = session.robot
  const scores = { ...session.scores }
  let robot = robotBefore

  if (roundWinner) {
    scores[roundWinner] += 1
    robot += roundWinner === 1 ? -RULES.versus.step : RULES.versus.step
  }
  robot = clamp(robot, -RULES.versus.max, RULES.versus.max)

  const reachedWinScore = ([1, 2] as const).filter(
    (player) => scores[player] >= RULES.versus.winScore,
  )
  const winner = reachedWinScore.length === 1 ? reachedWinScore[0] : null
  const isOver = reachedWinScore.length > 0

  const primary =
    (roundWinner ? roundResults[roundWinner] : undefined) ??
    roundResults[1] ??
    roundResults[2]

  return {
    ...session,
    phase: 'result',
    roundsPlayed: session.roundsPlayed + 1,
    scores,
    robot,
    roundResults,
    roundWinner,
    previousRound: null,
    acknowledged: {},
    lastRound: primary ? { ...primary, robotBefore, robotAfter: robot } : null,
    winner,
    isOver,
  }
}

function advanceToNextRound(session: SessionState): SessionState {
  const virtualSolo =
    session.mode === 'solo' && session.robotMode === 'virtual'

  const stageComplete =
    virtualSolo && session.stageProgress >= 8

  if (!virtualSolo) {
    const microgame = getNextMicrogame(
      session.difficulty,
      session.history,
      session.language,
    )

    return {
      ...session,
      round: session.round + 1,
      phase: 'intro',
      microgame,
      lastRound: null,
      roundResults: {},
      roundWinner: null,
      pendingRobotWinner: null,
      history: [...session.history, microgame.id],
    }
  }

  const nextStage = stageComplete ? session.stage + 1 : session.stage

  /*
   * Climb the ladder from the CURRENT difficulty rather than assuming the
   * stage index maps to a fixed easy->medium->hard->extreme sequence. The
   * previous mapping (LADDER[session.stage]) desynced every session that
   * did not start at easy: a medium start stayed medium after its first
   * stage clear instead of advancing to hard.
   */
  const nextDifficulty: Difficulty = stageComplete
    ? nextDifficultyInLadder(session.difficulty)
    : session.difficulty

  const microgame = getNextMicrogame(
    nextDifficulty,
    session.history,
    session.language,
  )

  return {
    ...session,
    difficulty: nextDifficulty,
    stage: nextStage,
    stageProgress: stageComplete ? 0 : session.stageProgress,
    round: session.round + 1,
    phase: 'intro',
    microgame,
    lastRound: null,
    roundResults: {},
    roundWinner: null,
    pendingRobotWinner: null,
    history: [...session.history, microgame.id],
  }
}


export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'GO_TO':
      return { ...state, screen: action.screen, overlay: null }

    case 'SELECT_MODE':
      return { ...state, mode: action.mode, screen: 'difficulty' }

    case 'SELECT_DIFFICULTY':
      return { ...state, difficulty: action.difficulty, screen: 'briefing' }

  case 'SET_ROBOT_MODE':
    return { ...state, robotMode: action.robotMode }

  case 'SET_LANGUAGE': {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, action.language)
    } catch {
      // Private-mode or storage-denied; the toggle simply will not persist.
    }

    /*
     * Language swaps re-brand the shell and the generators; leaving an
     * active session running across a language change would mix twins.
     * Returning to the menu keeps everything coherent.
     */
    return { ...state, language: action.language, screen: 'menu', session: null, isDevSession: false }
  }

    case 'START_SESSION': {
      
      if (!state.mode) return { ...state, screen: 'mode' }
      if (!state.difficulty) return { ...state, screen: 'difficulty' }
      if (state.robotMode === 'physical') {
        setRobotColor(1, 'red')
        setRobotColor(2, 'blue')
      }
      return {
        ...state,
        screen: 'session',
        overlay: null,
        session: createSession(state.mode, state.difficulty, state.robotMode, state.language),
      }
    }

   case 'RESTART_SESSION': {
  const session = state.session
  if (!session) return state

  if (state.robotMode === 'physical') {
    setRobotColor(1, 'red')
    setRobotColor(2, 'blue')
  }

  const microgame = state.isDevSession
    ? session.microgame
    : getNextMicrogame(session.difficulty, [], session.language)

  return {
    ...state,
    screen: 'session',
    overlay: null,
    session: freshSession(
      session.mode,
      session.difficulty,
      session.robotMode,
      session.language,
      microgame,
    ),
  }
}
    case 'START_DEV_SESSION':
      return {
        ...state,
        screen: 'session',
        overlay: null,
        session: createDevSession(
          action.mode,
          action.difficulty,
          state.robotMode,
          state.language,
          action.serial,
          action.family,
        ),
      }

    case 'SET_PHASE': {
      if (!state.session) return state

      const matchStartedAt =
        action.phase === 'playing' && state.session.matchStartedAt === null
          ? Date.now()
          : state.session.matchStartedAt

      return {
        ...state,
        session: {
          ...state.session,
          phase: action.phase,
          matchStartedAt,
        },
      }
    }
    

case 'RESOLVE_ROUND': {
  const session = state.session

  if (!session || session.phase !== 'playing') return state

  if (session.mode === 'solo') {
    return {
      ...state,
      session: resolveSoloRound(session, action.result),
    }
  }

  const player = action.result.player

  if (!player || session.roundResults[player]) return state

  const roundResults = {
    ...session.roundResults,
    [player]: action.result,
  }

  // The first correct answer wins the round.
  // Do NOT end the round yet — the other player still gets to answer.
  const roundWinner =
    session.roundWinner ??
    (action.result.outcome === 'success' ? player : null)

  const bothPlayersFinished =
    Boolean(roundResults[1]) && Boolean(roundResults[2])

  if (bothPlayersFinished) {
    return {
      ...state,
      session: finishVersusRound(
        session,
        roundResults,
        roundWinner,
      ),
    }
  }

  return {
    ...state,
    session: {
      ...session,
      roundResults,
      roundWinner,
    },
  }
}

    case 'ACKNOWLEDGE_RESULT': {
  const session = state.session
  if (!session) return state

  if (session.phase !== 'result') return state

  if (session.isOver) {
    return {
      ...state,
      screen: 'gameover',
      overlay: null,
      session: {
        ...session,
        acknowledged: {
          ...session.acknowledged,
          [action.player]: true,
        },
      },
    }
  }

  if (session.mode === 'solo') {
    return {
      ...state,
      overlay: null,
      session: advanceToNextRound(session),
    }
  }

  const acknowledged = {
    ...session.acknowledged,
    [action.player]: true,
  }

  if (!acknowledged[1] || !acknowledged[2]) {
    return {
      ...state,
      overlay: null,
      session: {
        ...session,
        acknowledged,
      },
    }
  }

  if (session.pendingRobotWinner !== null) {
  return {
    ...state,
    screen: 'gameover',
    overlay: null,
    session: {
      ...session,
      acknowledged,
      winner: session.pendingRobotWinner,
      pendingRobotWinner: null,
      isOver: true,
    },
  }
}

return {
  ...state,
  overlay: null,
  session: {
    ...advanceToNextRound(session),
    previousRound: {
      results: session.roundResults,
      roundWinner: session.roundWinner,
    },
    acknowledged,
  },
}
}

    case 'NEXT_ROUND': {
      const session = state.session
      if (!session) return state
      if (session.isOver) return { ...state, screen: 'gameover', overlay: null }
      return { ...state, session: advanceToNextRound(session) }
    }

    case 'MATCH_TIMEOUT': {
      const session = state.session
      if (!session || session.mode !== 'versus' || session.isOver) return state

      const p1 = session.scores[1]
      const p2 = session.scores[2]
      const winner = p1 > p2 ? 1 : p2 > p1 ? 2 : null

      return {
        ...state,
        screen: 'gameover',
        overlay: null,
        session: {
          ...session,
          phase: 'result',
          winner,
          isOver: true,
        },
      }
    }
case 'ROBOT_COLLISION': {
  const session = state.session
  if (!session || session.mode !== 'versus' || session.isOver) return state

  if (session.pendingRobotWinner !== null) return state

  return {
    ...state,
    session: {
      ...session,
      pendingRobotWinner: action.winner,
    },
  }
}
    case 'OPEN_OVERLAY':
      return { ...state, overlay: action.overlay }

    case 'CLOSE_OVERLAY':
      return { ...state, overlay: null }

    case 'SET_DEV_CONTROLLER_READY':
      return { ...state, devControllerReady: action.value }

    case 'QUIT_TO_MENU': {
      if (state.isDevSession) {
        return { ...state, screen: 'dev', overlay: null, session: null }
      }

      if (state.robotMode === 'physical') {
        setRobotColor(1, 'off')
        setRobotColor(2, 'off')
      }

      return { ...initialGameState }
    }

    default:
      return state
  }
}
