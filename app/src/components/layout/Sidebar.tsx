'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Leaf, Timer, FolderTree, BarChart3, Settings, X } from 'lucide-react'
import { useUIStore } from '@/store/uiStore'

const NAV = [
  { href: '/', label: 'Grove', icon: Leaf },
  { href: '/timers', label: 'Timers', icon: Timer },
  { href: '/projects', label: 'Projects', icon: FolderTree },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const closeSidebar = useUIStore((s) => s.closeSidebar)

  return (
    <>
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-forest-text/40 backdrop-blur-sm md:hidden"
          onClick={closeSidebar}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-forest-border bg-forest-surface px-4 py-6 transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2" onClick={closeSidebar}>
            <Leaf className="text-forest-green" size={26} />
            <span className="font-display text-2xl text-forest-text">Grovekeeper</span>
          </Link>
          <button
            onClick={closeSidebar}
            className="rounded-md p-1 text-forest-muted hover:bg-forest-surface-2 md:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={closeSidebar}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 font-body text-base transition-colors ${
                  active
                    ? 'bg-forest-green-deep text-white'
                    : 'text-forest-text hover:bg-forest-surface-2'
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-6 px-2">
          <p className="font-display text-sm text-forest-muted">Grovekeeper</p>
          <p className="font-body text-xs italic text-forest-muted">
            Tend your time. Grow your work.
          </p>
        </div>
      </aside>
    </>
  )
}
