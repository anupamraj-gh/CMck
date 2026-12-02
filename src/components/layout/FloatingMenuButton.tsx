import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, Utensils, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useContent } from '@/config/content'
import { useFooterAvoidance } from '@/hooks/useFooterAvoidance'
import { formatCurrency } from '@/lib/utils'

export function FloatingMenuButton() {
  const location = useLocation()
  const { products } = useContent()
  const liftPx = useFooterAvoidance()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname, location.hash])

  if (location.pathname === '/checkout') return null

  return (
    <div
      className="fixed inset-x-0 bottom-28 z-40 flex justify-end px-4 sm:bottom-32 sm:px-8 pointer-events-none"
      style={{ paddingBottom: 'max(0px, env(safe-area-inset-bottom))' }}
    >
      <div
        ref={menuRef}
        className="pointer-events-auto relative"
        style={{ transform: `translateY(-${liftPx}px)` }}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu list' : 'Open menu list'}
          onClick={() => setIsOpen((open) => !open)}
          className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 bg-paper/95 px-4 font-hand text-lg text-ink craft-shadow-lg transition-transform duration-standard ease-movement hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-deep"
        >
          {isOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Utensils className="h-4 w-4" aria-hidden="true" />
          )}
          Menu
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <nav
            id="floating-menu-list"
            aria-label="Current menu"
            className="absolute bottom-full right-0 mb-3 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border-2 border-ink/10 bg-paper craft-shadow-lg"
          >
            <h2 className="border-b border-ink-faint/20 px-4 py-3 font-hand text-xl text-ink">
              Our Menu
            </h2>
            <ul className="max-h-[min(60vh,24rem)] overflow-y-auto p-2">
              <li>
                <Link
                  to="/launch-offer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-sm text-ink-soft transition-colors hover:bg-purple/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-deep"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-ink">Launch Offer</span>
                    <span className="block text-xs">Browse bundles</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    to={`/product/${product.id}#customize`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-sm text-ink-soft transition-colors hover:bg-purple/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-deep"
                  >
                    <span className="min-w-0 truncate font-bold text-ink">{product.name}</span>
                    <span className="shrink-0 text-xs">{formatCurrency(product.basePrice)}+</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/#menu"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-1 border-t border-ink-faint/20 px-4 py-3 text-sm font-bold text-coral-deep hover:bg-purple/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-deep"
            >
              View full menu
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        )}
      </div>
    </div>
  )
}
