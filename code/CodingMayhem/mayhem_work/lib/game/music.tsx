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

/**
 * Drop a looping track at public/music/theme.mp3 to turn the music on.
 * Until that file exists the player stays silent and the Settings row says so,
 * so a missing track is never an error.
 */
export const MUSIC_SRC = '/music/theme.mp3'

const STORAGE_KEY = 'pmm:music'
const DEFAULT_VOLUME = 0.35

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
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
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
    // Private windows and blocked site data: the choice just will not persist.
  }
}

interface MusicContextValue {
  /** True once a track has loaded far enough to play. */
  available: boolean
  enabled: boolean
  volume: number
  setEnabled: (enabled: boolean) => void
  setVolume: (volume: number) => void
}

const MusicContext = createContext<MusicContextValue | null>(null)

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [available, setAvailable] = useState(false)
  const [enabled, setEnabledState] = useState(true)
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME)

  // Load the saved choice on the client only, so server and client markup match.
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
    // The element is created once; volume changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  /**
   * Browsers refuse to start audio before the page has been interacted with, so
   * the first button press, key or click is what actually starts the track.
   */
  useEffect(() => {
    if (!available) return

    const audio = audioRef.current
    if (!audio) return

    const tryPlay = () => {
      if (!enabled || !audio.paused) return
      void audio.play().catch(() => {
        // Still blocked: the next interaction will try again.
      })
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
    const audio = audioRef.current
    if (!audio || !available) return
    if (!enabled) audio.pause()
  }, [enabled, available])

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
    () => ({ available, enabled, volume, setEnabled, setVolume }),
    [available, enabled, volume, setEnabled, setVolume],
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