'use client'

import { Code2, Coffee } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CodingLanguage } from '@/lib/game/types'
import { useGame } from '@/lib/game/game-context'

const OPTIONS: { value: CodingLanguage; label: string; Icon: typeof Coffee }[] = [
  { value: 'python', label: 'Python', Icon: Code2 },
  { value: 'java', label: 'Java', Icon: Coffee },
]

/**
 * Segmented Python/Java control. Mirrors ThemeToggle's pill styling and is
 * only mounted on the Main Menu, so a language swap can never tear down a
 * running session (SET_LANGUAGE also returns to the menu defensively).
 */
export function LanguageToggle({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const { state, dispatch } = useGame()

  return (
    <div
      role="group"
      aria-label="Coding language"
      className={cn(
        'arcade-panel relative inline-flex items-center gap-1 rounded-full p-1',
        className,
      )}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = state.language === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) dispatch({ type: 'SET_LANGUAGE', language: value })
            }}
            className={cn(
              'font-display inline-flex items-center gap-2 rounded-full uppercase transition-all duration-200',
              size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs',
              active
                ? value === 'java'
                  ? 'bg-secondary text-secondary-foreground shadow-[0_0_18px_-4px_var(--secondary)]'
                  : 'bg-primary text-primary-foreground shadow-[0_0_18px_-4px_var(--primary)]'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
