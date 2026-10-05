'use client'

import { Bluetooth, Gamepad2, Music, VolumeX } from 'lucide-react'
import { ArcadeButton } from '../arcade-button'
import { OverlayShell } from '../overlay-shell'
import { useMusic } from '@/lib/game/music'
import { ThemeToggle } from '../theme-toggle'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface/70 px-5 py-4 ring-1 ring-border">
      <span className="font-display text-sm uppercase text-foreground">{label}</span>
      {children}
    </div>
  )
}

function ComingSoon({ icon }: { icon: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase text-muted-foreground">
      {icon}
      Not connected
    </span>
  )
}

function MusicControls() {
  const { available, enabled, volume, setEnabled, setVolume } = useMusic()

  if (!available) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase text-muted-foreground">
        <Music className="size-3.5" aria-hidden="true" />
        No track installed
      </span>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
        disabled={!enabled}
        aria-label="Music volume"
        className="w-32 accent-[var(--accent)] disabled:opacity-40"
      />
      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        aria-pressed={enabled}
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ring-2 transition ${
          enabled
            ? 'bg-accent/10 text-accent ring-accent'
            : 'bg-muted text-muted-foreground ring-border'
        }`}
      >
        {enabled ? (
          <Music className="size-3.5" aria-hidden="true" />
        ) : (
          <VolumeX className="size-3.5" aria-hidden="true" />
        )}
        {enabled ? 'On' : 'Off'}
      </button>
    </div>
  )
}

export function SettingsOverlay({ onClose }: { onClose: () => void }) {
  return (
    <OverlayShell title="Settings" onEscape={onClose}>
      <div className="flex flex-col gap-3">
        <Row label="Theme">
          <ThemeToggle size="sm" />
        </Row>
        <Row label="Music">
          <MusicControls />
        </Row>
        <Row label="Controller">
          <ComingSoon icon={<Gamepad2 className="size-3.5" aria-hidden="true" />} />
        </Row>
        <Row label="mBot">
          <ComingSoon icon={<Bluetooth className="size-3.5" aria-hidden="true" />} />
        </Row>
      </div>
      <div className="mt-8 flex justify-center">
        <ArcadeButton size="lg" onClick={onClose}>
          Done
        </ArcadeButton>
      </div>
    </OverlayShell>
  )
}