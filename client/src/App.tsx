import React, { useState, useEffect, Suspense, lazy } from 'react'
import { AuthProvider } from './context/AuthContext'
import { CompareProvider } from './context/CompareContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Navbar } from './components/Navbar'
import { InstantSearchModal } from './components/InstantSearchModal'
import { AuthModal } from './components/AuthModal'
import { ComparisonTray } from './components/ComparisonTray'
import { HomePage } from './pages/HomePage'
import { SubjectDetailPage } from './pages/SubjectDetailPage'

const ChartsPage = lazy(() => import('./pages/ChartsPage').then(m => ({ default: m.ChartsPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })))
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })))
const ComparePage = lazy(() => import('./pages/ComparePage').then(m => ({ default: m.ComparePage })))
const WatchlistsPage = lazy(() => import('./pages/WatchlistsPage').then(m => ({ default: m.WatchlistsPage })))
const WatchlistDetailPage = lazy(() => import('./pages/WatchlistDetailPage').then(m => ({ default: m.WatchlistDetailPage })))
const ForecastPage = lazy(() => import('./pages/ForecastPage').then(m => ({ default: m.ForecastPage })))

export const AppContent: React.FC = () => {
  const { toggleTheme } = useTheme()
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    // SPA navigation handler
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
      window.scrollTo(0, 0)
    }

    // Intercept internal link clicks for smooth SPA transitions
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a')
      if (
        target &&
        target.href &&
        target.origin === window.location.origin &&
        !target.hasAttribute('download') &&
        target.target !== '_blank' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey
      ) {
        e.preventDefault()
        const newPath = target.pathname + target.search + target.hash
        window.history.pushState(null, '', newPath)
        setCurrentPath(target.pathname)
        window.scrollTo(0, 0)
      }
    }

    // Global keyboard shortcuts: Cmd/Ctrl+K or '/' for search, 'T' for Theater Mode, 'Esc' to close
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen(true)
        return
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false)
        return
      }

      const target = e.target as HTMLElement | null
      const tagName = target?.tagName
      const isTyping =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        Boolean(target?.isContentEditable)

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return

      if (e.key === '/') {
        e.preventDefault()
        setIsSearchOpen(true)
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault()
        toggleTheme()
      }
    }

    window.addEventListener('popstate', handlePopState)
    document.addEventListener('click', handleLinkClick)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('popstate', handlePopState)
      document.removeEventListener('click', handleLinkClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [toggleTheme])

  // Router matching
  const renderRoute = () => {
    // Subject Detail: /s/:slug
    if (currentPath.startsWith('/s/')) {
      const slug = currentPath.replace('/s/', '').split('/')[0]
      return <SubjectDetailPage slug={slug} />
    }

    // Charts: /charts
    if (currentPath === '/charts') {
      return <ChartsPage />
    }

    // Profile: /u/:username
    if (currentPath.startsWith('/u/')) {
      const username = currentPath.replace('/u/', '').split('/')[0]
      return <ProfilePage username={username} />
    }

    // Admin: /admin
    if (currentPath === '/admin') {
      return <AdminPage />
    }

    // Compare: /compare
    if (currentPath === '/compare') {
      return <ComparePage />
    }

    // Watchlist Detail: /lists/:slug
    if (currentPath.startsWith('/lists/') && currentPath !== '/lists') {
      const slug = currentPath.replace('/lists/', '').split('/')[0]
      return <WatchlistDetailPage slug={slug} />
    }

    // Watchlists: /lists
    if (currentPath === '/lists') {
      return <WatchlistsPage />
    }

    // Forecast: /forecast
    if (currentPath === '/forecast') {
      return <ForecastPage />
    }

    // Default: HomePage
    return <HomePage />
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Skip Navigation Link for Screen Readers & Keyboard Users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:bg-[#0A0A0A] focus:text-[#FAF8F5] focus:font-mono focus:text-xs focus:rounded-sm focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Editorial Masthead Navbar */}
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} currentPath={currentPath} />

      {/* Main Page Canvas */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 focus:outline-none">
        <Suspense
          fallback={
            <div className="py-24 text-center font-mono text-xs text-[#666660] tracking-wider uppercase">
              Loading cinema reel...
            </div>
          }
        >
          {renderRoute()}
        </Suspense>
      </main>

      {/* Floating Side-by-Side Comparison Tray */}
      <ComparisonTray />

      {/* Editorial Colophon / Footer */}
      <footer className="no-print border-t border-[var(--border)] bg-[var(--canvas)] mt-16 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#666660]">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-black text-sm">ENGIRATE</span>
            <span>— The B.Tech Engineering Cinema Journal</span>
          </div>
          <div>
            <span>CBSE Certified • Letterboxd meets IMDb for Engineering Students</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <InstantSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
      <AuthModal />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <CompareProvider>
            <AppContent />
          </CompareProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
