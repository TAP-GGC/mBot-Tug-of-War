'use client'

import { useEffect, useState, type ReactNode } from 'react'

/**
 * The game is laid out once at this size and then scaled to whatever screen it
 * lands on, so a classroom projector shows the same thing as a 1080p laptop.
 *
 * Every player-facing screen must fit inside these bounds. Build to the canvas,
 * not to the browser window: `h-full`, never `min-h-screen`.
 */
export const STAGE_WIDTH = 1280
export const STAGE_HEIGHT = 720

function fitScale(width: number, height: number) {
  return Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT)
}

/**
 * Scales the canvas to fill as much of the viewport as it can without cropping,
 * centred, with letterbox bars on whatever aspect ratio is left over.
 */
export function FitStage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const measure = () => {
      setScale(fitScale(window.innerWidth, window.innerHeight))
    }

    measure()

    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)

    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
    }
  }, [])

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-background">
      <div
        className="relative shrink-0 overflow-hidden"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  )
}