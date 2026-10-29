
'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export const MUSIC_SRC = '/music/theme.mp3'
export const EXTREME_PREVIEW_SRC = '/music/extreme.mp3'
export const EXTREME_HOVER_SOUND = '/sounds/extreme-hover.mp3'

const STORAGE_KEY = 'pmm:music'
const DEFAULT_VOLUME = 0.35
const FADE_MS = 900

interface StoredPreference {
  enabled: boolean
  volume: number
}

function readPreference(): StoredPreference {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { enabled: true, volume: DEFAULT_VOLUME }
    const parsed = JSON.parse(raw) as Partial<StoredPreference>
    return {
      enabled: parsed.enabled !== false,
      volume:
        typeof parsed.volume === 'number' &&
        parsed.volume >= 0 &&
        parsed.volume <= 1
          ? parsed.volume
          : DEFAULT_VOLUME,
    }
  } catch {
    return { enabled: true, volume: DEFAULT_VOLUME }
  }
}

function writePreference(preference: StoredPreference) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preference))
  } catch {
    // Preferences still work for this session.
  }
}

interface MusicContextValue {
  available: boolean
  enabled: boolean
  volume: number
  setEnabled: (enabled: boolean) => void
  setVolume: (volume: number) => void
  previewExtreme: () => void
  stopExtremePreview: (force?: boolean) => void
  confirmExtreme: () => void
}

const MusicContext = createContext<MusicContextValue | null>(null)

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const previewRef = useRef<HTMLAudioElement | null>(null)
  const hoverSoundRef = useRef<HTMLAudioElement | null>(null)
  const menuFadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const previewFadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const transitionIdRef = useRef(0)
  const previewActiveRef = useRef(false)
  const extremeConfirmedRef = useRef(false)

  const [available, setAvailable] = useState(false)
  const [enabled, setEnabledState] = useState(true)
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME)

  useEffect(() => {
    const preference = readPreference()
    setEnabledState(preference.enabled)
    setVolumeState(preference.volume)
  }, [])

  useEffect(() => {
    const audio = new Audio(MUSIC_SRC)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = volume
    audioRef.current = audio

    const onReady = () => setAvailable(true)
    const onError = () => setAvailable(false)

    audio.addEventListener('canplay', onReady)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('canplay', onReady)
      audio.removeEventListener('error', onError)
      audio.pause()
      audioRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const preview = new Audio(EXTREME_PREVIEW_SRC)
    preview.loop = true
    preview.preload = 'auto'
    preview.volume = 0
    previewRef.current = preview

    const hoverSound = new Audio(EXTREME_HOVER_SOUND)
    hoverSound.preload = 'auto'
    hoverSound.volume = 0.7
    hoverSoundRef.current = hoverSound

    return () => {
      preview.pause()
      hoverSound.pause()
      previewRef.current = null
      hoverSoundRef.current = null
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = previewActiveRef.current ? 0 : volume
    }
  }, [volume])

  
  const clearFade = useCallback(
    (audio: HTMLAudioElement) => {
      const timerRef =
        audio === previewRef.current
          ? previewFadeTimerRef
          : menuFadeTimerRef

      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    },
    [],
  )

  const fade = useCallback(
    (
      audio: HTMLAudioElement,
      from: number,
      to: number,
      transitionId: number,
      onComplete?: () => void,
    ) => {
      const timerRef =
        audio === previewRef.current
          ? previewFadeTimerRef
          : menuFadeTimerRef

      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }

      const steps = 18
      const stepMs = FADE_MS / steps
      let step = 0
      audio.volume = from

      timerRef.current = setInterval(() => {
        if (transitionIdRef.current !== transitionId) {
          if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
          }
          return
        }

        step += 1
        audio.volume = Math.max(
          0,
          Math.min(1, from + ((to - from) * step) / steps),
        )

        if (step >= steps) {
          if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
          }
          onComplete?.()
        }
      }, stepMs)
    },
    [],
  )



  const previewExtreme = useCallback(() => {
    if (!enabled || previewActiveRef.current) return

    const menu = audioRef.current
    const preview = previewRef.current
    const hoverSound = hoverSoundRef.current
    if (!menu || !preview || !hoverSound) return

    previewActiveRef.current = true
    const transitionId = ++transitionIdRef.current
    clearFade(menu)
    clearFade(preview)

    // Play the chime once, while the music transitions underneath it.
    hoverSound.pause()
    hoverSound.currentTime = 0
    void hoverSound.play().catch(() => {})

    void preview.play().then(() => {
      if (transitionIdRef.current !== transitionId) return
      preview.volume = 0
      fade(preview, 0, volume, transitionId)
    }).catch(() => {
      previewActiveRef.current = false
    })

    fade(menu, menu.volume, 0, transitionId, () => {
      menu.pause()
    })
  }, [enabled, volume, clearFade, fade])

  const stopExtremePreview = useCallback((force = false) => {
  if (extremeConfirmedRef.current && !force) return

  if (force) {
    extremeConfirmedRef.current = false
  }

  if (!previewActiveRef.current) return

    previewActiveRef.current = false
    const transitionId = ++transitionIdRef.current
    const menu = audioRef.current
    const preview = previewRef.current

    if (menu) clearFade(menu)
    if (preview) clearFade(preview)

  
    if (preview) {
      fade(preview, preview.volume, 0, transitionId, () => {
        preview.pause()
        preview.currentTime = 0
      })
    }

    if (menu && enabled) {
      menu.volume = 0
      void menu.play().catch(() => {})
      fade(menu, 0, volume, transitionId)
    }
  }, [enabled, volume, clearFade, fade])

  const confirmExtreme = useCallback(() => {
  extremeConfirmedRef.current = true
}, [])


  useEffect(() => {
    if (!available) return

    const audio = audioRef.current
    if (!audio) return

    const tryPlay = () => {
      if (!enabled || previewActiveRef.current || !audio.paused) return
      void audio.play().catch(() => {})
    }

    tryPlay()
    window.addEventListener('pointerdown', tryPlay)
    window.addEventListener('keydown', tryPlay)
    window.addEventListener('controller-input', tryPlay)

    return () => {
      window.removeEventListener('pointerdown', tryPlay)
      window.removeEventListener('keydown', tryPlay)
      window.removeEventListener('controller-input', tryPlay)
    }
  }, [available, enabled])

  useEffect(() => {
    if (enabled) return

    stopExtremePreview()
    audioRef.current?.pause()
    previewRef.current?.pause()
    if (hoverSoundRef.current) {
      hoverSoundRef.current.pause()
      hoverSoundRef.current.currentTime = 0
    }
  }, [enabled, stopExtremePreview])

  const setEnabled = useCallback(
    (next: boolean) => {
      setEnabledState(next)
      writePreference({ enabled: next, volume })
    },
    [volume],
  )

  const setVolume = useCallback(
    (next: number) => {
      setVolumeState(next)
      writePreference({ enabled, volume: next })
    },
    [enabled],
  )

  const value = useMemo(
    () => ({
      available,
      enabled,
      volume,
      setEnabled,
      setVolume,
      previewExtreme,
      stopExtremePreview,
      confirmExtreme,
    }),
    [
      available,
      enabled,
      volume,
      setEnabled,
      setVolume,
      previewExtreme,
      stopExtremePreview,
      confirmExtreme,
    ],
  )

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
}

export function useMusic() {
  const ctx = useContext(MusicContext)

  if (!ctx) {
    throw new Error('useMusic must be used within MusicProvider')
  }

  return ctx
}
