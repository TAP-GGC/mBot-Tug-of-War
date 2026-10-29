
'use client'


const SOUND_FILES = {
  hover: '/sounds/hover.mp3',
  confirmation: '/sounds/confirmation.mp3',
  tick: '/sounds/countdown-tick.wav',
  go: '/sounds/countdown-go.wav',
  select: '/sounds/answer-select.wav',
  correct: '/sounds/correct.wav',
  wrong: '/sounds/wrong.wav',
  timeout: '/sounds/timeout.wav',
  stageClear: '/sounds/stage-clear.wav',
  gameOver: '/sounds/game-over.wav',
} as const


export type GameSound = keyof typeof SOUND_FILES

const audioCache = new Map<GameSound, HTMLAudioElement>()

export function playGameSound(
  sound: GameSound,
  volume = sound === 'hover' ? 0.2 : 0.75
) {
  if (typeof window === 'undefined') return

  try {
    let audio = audioCache.get(sound)

    if (!audio) {
      audio = new Audio(SOUND_FILES[sound])
      audio.preload = 'auto'
      audioCache.set(sound, audio)
    }

    // Restart the effect if the same sound is triggered again.
    audio.pause()
    audio.currentTime = 0
    audio.volume = Math.max(0, Math.min(1, volume))

    void audio.play().catch(() => {
      // Browsers may block playback until the player interacts.
    })
  } catch {
    // Sound effects must never interrupt gameplay.
  }
}
