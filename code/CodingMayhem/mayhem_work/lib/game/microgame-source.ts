import { DIFFICULTIES } from './config'
import {
  familiesForDifficulty,
  familyFromMicrogameId,
  generateMicrogame,
} from './challenges'
import type { CodingLanguage, Difficulty, MicrogameDefinition } from './types'

/*
 * Safety hatch for the family cooldown below: if every family is inside the
 * recency window (must not happen, since the window is familyCount - 1) the
 * generation retries stop here instead of spinning forever.
 */
const MAX_RETRIES = 16

/**
 * Avoid repeating the same mechanic before every other mechanic has had
 * a chance to appear. The recency window covers one full family cycle
 * (family count minus one), so a session only sees the same family again
 * after all its siblings have shown up at least once.
 */
export function getNextMicrogame(
  difficulty: Difficulty,
  history: string[],
  language: CodingLanguage = 'python',
): MicrogameDefinition {
  const families = familiesForDifficulty(difficulty, language)
  const windowSize = Math.max(0, families.length - 1)

  const recentFamilies = new Set(
    history.slice(-windowSize).map(familyFromMicrogameId),
  )

  let microgame = generateMicrogame(difficulty, history.length, undefined, language)

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    if (!recentFamilies.has(familyFromMicrogameId(microgame.id))) break

    microgame = generateMicrogame(difficulty, history.length + attempt, undefined, language)
  }

  /*
   * Guarantee the cooldown: if random draws kept landing on recent
   * families, pick one of the non-recent ones outright. With the
   * window at familyCount - 1 this is always non-empty.
   */
  if (recentFamilies.has(familyFromMicrogameId(microgame.id))) {
    const allowed = families.filter((family) => !recentFamilies.has(family))

    if (allowed.length > 0) {
      microgame = generateMicrogame(
        difficulty,
        history.length + MAX_RETRIES + 1,
        allowed[Math.floor(Math.random() * allowed.length)] as Parameters<typeof generateMicrogame>[2],
        language,
      )
    }
  }

  return {
    ...microgame,
    timeLimit: Math.max(4, Math.round(microgame.timeLimit * DIFFICULTIES[difficulty].timeMultiplier)),
  }
}
