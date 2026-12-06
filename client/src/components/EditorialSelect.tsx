import React, { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Check } from 'lucide-react'

export interface SelectOption {
  value: string
  label: string
  meta?: string
}

interface EditorialSelectProps {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  ariaLabel: string
  align?: 'left' | 'right'
  emphasize?: boolean
  fullWidth?: boolean
  className?: string
}

export const EditorialSelect: React.FC<EditorialSelectProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'left',
  emphasize = false,
  fullWidth = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listboxId = useId()

  const selectedOption = options.find((o) => o.value === value) || options[0]
  const isFiltered = value !== '' && options[0]?.value === ''

  useEffect(() => {
    if (!open) return
    const idx = options.findIndex((o) => o.value === value)
    setHighlightedIndex(idx >= 0 ? idx : 0)

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open, value, options])

  const selectIndex = (index: number) => {
    const opt = options[index]
    if (!opt) return
    onChange(opt.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setOpen(true)
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % options.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setHighlightedIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setHighlightedIndex(options.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      selectIndex(highlightedIndex)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? 'block w-full' : 'inline-block'} ${className}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`group flex items-center justify-between gap-2.5 text-xs font-mono px-3 ${
          fullWidth ? 'w-full py-2' : 'py-1.5'
        } rounded-sm border transition-all duration-150 cursor-pointer select-none ${
          open
            ? 'bg-[var(--card)] border-[var(--text-primary)] text-[var(--text-primary)] shadow-sm'
            : isFiltered
            ? 'bg-[var(--card)] border-[var(--amber)]/70 text-[var(--text-primary)] hover:border-[var(--text-primary)]'
            : 'bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
        } ${emphasize ? 'font-semibold' : ''}`}
      >
        <span className="flex items-center gap-1.5 truncate">
          {isFiltered && (
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--amber)] shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0 transition-transform duration-200 ease-out ${
            open ? 'rotate-180 text-[var(--text-primary)]' : 'group-hover:text-[var(--text-primary)]'
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`editorial-dropdown-panel absolute z-40 mt-1.5 ${
            fullWidth ? 'w-full min-w-full' : 'min-w-[200px]'
          } max-h-64 overflow-y-auto bg-[var(--card)] border border-[var(--border-elevated)] rounded-sm py-1 shadow-xl ${
            align === 'right' ? 'left-0 md:left-auto md:right-0' : 'left-0'
          }`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value
            const isHighlighted = idx === highlightedIndex
            return (
              <li
                key={opt.value || '__all__'}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => selectIndex(idx)}
                className={`flex items-center justify-between gap-3 px-3 py-2 text-xs font-mono cursor-pointer transition-colors duration-100 ${
                  isSelected
                    ? 'bg-[var(--surface-muted)] text-[var(--text-primary)] font-semibold'
                    : isHighlighted
                    ? 'bg-[var(--surface-muted)]/70 text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    className={`w-1 h-3.5 rounded-full transition-opacity duration-150 ${
                      isSelected ? 'bg-[var(--amber)] opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
