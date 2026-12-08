import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { DirectorsCut } from '../types'
import { X, Users, BarChart3, ShieldAlert, Film } from 'lucide-react'

interface DirectorsCutModalProps {
  isOpen: boolean
  onClose: () => void
  subjectTitle: string
  subjectAcronym: string
  directorsCut: DirectorsCut
}

export const DirectorsCutModal: React.FC<DirectorsCutModalProps> = ({
  isOpen,
  onClose,
  subjectTitle,
  subjectAcronym,
  directorsCut,
}) => {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const { scoreStddev, variance, voteCounts, branchBreakdown, statusTagCounts, totalVotes } = directorsCut

  const getVarianceAnalysis = (sigma: number) => {
    if (sigma >= 2.0) {
      return 'Severe Academic Polarization. Students either experienced spiritual enlightenment or total cognitive ruin. Virtually no middle ground.'
    }
    if (sigma <= 1.0) {
      return 'High Consensus Trauma. Broad agreement across student cohorts—this syllabus is predictably unforgiving.'
    }
    return 'Standard Academic Variance. A balanced distribution of survivors, casualties, and last-night miracles.'
  }

  const casualtyTotal = Object.values(statusTagCounts).reduce((a, b) => a + b, 0) || 1
  const maxVoteCount = Math.max(1, ...voteCounts.map((v) => v.count))

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="directors-cut-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="editorial-dropdown-panel w-full max-w-2xl bg-[var(--canvas)] text-[var(--text-primary)] p-5 sm:p-8 rounded-sm shadow-2xl border border-[var(--text-primary)] space-y-6 my-auto max-h-[90vh] overflow-y-auto">
        {/* Archival Film Slate Header */}
        <div className="border-b border-[var(--border)] pb-4 flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="censor-stamp text-[10px] text-[var(--crimson)] border-[var(--crimson)]">
                Unrated Director&apos;s Cut
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-secondary)] flex items-center gap-1">
                <Film className="w-3 h-3 text-[var(--amber)]" />
                <span>Archive Dossier • 3× Click</span>
              </span>
            </div>

            <h2
              id="directors-cut-title"
              className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {subjectTitle} ({subjectAcronym})
            </h2>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Raw variance telemetry, departmental split &amp; casualty ledger
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Director's Cut modal"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-sm border border-transparent hover:border-[var(--border)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Statistical Variance Dossier */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-sm">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] block">
              Std. Deviation (σ)
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-[var(--amber)] mt-1 block">
              {scoreStddev.toFixed(2)}
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              Polarization index
            </span>
          </div>

          <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-sm">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] block">
              Variance (σ²)
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1 block">
              {variance.toFixed(2)}
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              Statistical spread
            </span>
          </div>

          <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-sm">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] block">
              Total Ballots
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1 block">
              {totalVotes}
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              Recorded community {totalVotes === 1 ? 'vote' : 'votes'}
            </span>
          </div>
        </div>

        {/* Editorial Commentary on Variance */}
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-sm space-y-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--amber)] block">
            Editorial Note • Variance Analysis
          </span>
          <p className="font-serif italic text-sm text-[var(--text-primary)] leading-relaxed">
            &ldquo;{getVarianceAnalysis(scoreStddev)}&rdquo;
          </p>
        </div>

        {/* Branch-by-Branch Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2">
            <Users className="w-4 h-4 text-[var(--text-secondary)]" />
            <h3 className="font-serif font-bold text-base text-[var(--text-primary)]">
              Departmental Polarization
            </h3>
          </div>

          {branchBreakdown.length === 0 ? (
            <p className="text-xs font-mono text-[var(--text-secondary)] italic">
              Insufficient branch metadata collected for this subject.
            </p>
          ) : (
            <div className="space-y-2.5">
              {branchBreakdown.map((b) => (
                <div key={b.branch} className="flex items-center justify-between text-xs font-mono gap-3">
                  <span className="text-[var(--text-primary)] font-medium w-32 truncate" title={b.branch}>
                    {b.branch}
                  </span>
                  <div className="flex-1 bg-[var(--surface-muted)] border border-[var(--border)] h-2.5 rounded-xs overflow-hidden">
                    <div
                      className="bg-[var(--amber)] h-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (b.avgScore / 10) * 100)}%` }}
                    />
                  </div>
                  <div className="text-right w-24 shrink-0 tabular-nums">
                    <span className="font-bold text-[var(--text-primary)]">{b.avgScore.toFixed(1)}</span>
                    <span className="text-[10px] text-[var(--text-secondary)] ml-1">
                      ({b.count} {b.count === 1 ? 'vote' : 'votes'})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Casualty Report (Status Tag Breakdown) */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2">
            <ShieldAlert className="w-4 h-4 text-[var(--crimson)]" />
            <h3 className="font-serif font-bold text-base text-[var(--text-primary)]">
              Casualty Report
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono text-xs">
            {Object.entries(statusTagCounts).map(([tag, count]) => {
              const pct = Math.round((count / casualtyTotal) * 100)
              return (
                <div
                  key={tag}
                  className="p-3 bg-[var(--card)] border border-[var(--border)] rounded-sm flex flex-col justify-between gap-1.5"
                >
                  <span className="text-[10px] text-[var(--text-secondary)] leading-snug">
                    {tag}
                  </span>
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span className="font-bold text-base text-[var(--text-primary)]">{count}</span>
                    <span className="text-[10px] text-[var(--text-secondary)]">({pct}%)</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Exact 1-10 Ballot Distribution */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2">
            <BarChart3 className="w-4 h-4 text-[var(--text-secondary)]" />
            <h3 className="font-serif font-bold text-base text-[var(--text-primary)]">
              Raw Ballot Distribution (1–10)
            </h3>
          </div>

          <div className="flex items-end justify-between gap-1.5 pt-3 h-28 px-1">
            {voteCounts.map((item) => {
              const heightPct = item.count > 0 ? Math.max(14, Math.round((item.count / maxVoteCount) * 100)) : 6
              return (
                <div key={item.score} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                    {item.count}
                  </span>
                  <div
                    className={`w-full rounded-xs transition-colors ${
                      item.count > 0
                        ? 'bg-[var(--amber)] hover:opacity-85'
                        : 'bg-[var(--border)]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`Score ${item.score}: ${item.count} ${item.count === 1 ? 'vote' : 'votes'}`}
                  />
                  <span className="text-[10px] font-mono tabular-nums font-medium text-[var(--text-secondary)]">
                    {item.score}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border)] pt-4 flex items-center justify-between gap-3 flex-wrap">
          <span className="font-mono text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">
            EngiRate Cinema Archive • Confidential Copy
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-mono bg-[#0A0A0A] text-[#FAF8F5] hover:opacity-90 rounded-sm font-semibold transition-opacity"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
