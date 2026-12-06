import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import QuickAddModal from '../components/giveaway/QuickAddModal'
import { supabase } from '../lib/supabase'
import {
  House,
  Inbox,
  BookmarkCheck,
  PackageCheck,
  CalendarDays,
  Heart,
  Users,
  Archive,
  Sparkles,
  Plus,
  MoreHorizontal,
  LogOut,
} from 'lucide-react'

const navigationItems = [
  { label: 'Home', path: '/', icon: House },
  { label: 'Inbox', path: '/inbox', icon: Inbox },
  { label: 'To Collect', path: '/to-collect', icon: BookmarkCheck },
  { label: 'Collected', path: '/collected', icon: PackageCheck },
  { label: 'Events', path: '/events', icon: CalendarDays },
  { label: 'People', path: '/people', icon: Users },
  { label: 'Expired', path: '/expired', icon: Archive },
  { label: 'Favorites', path: '/favorites', icon: Heart },
]

const primaryItems = navigationItems.slice(0, 4)
const secondaryItems = navigationItems.slice(4)

function MainLayout() {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [isMoreOpen, setIsMoreOpen] = useState(false)

  // กด Escape เพื่อปิด modal / เมนู More
  useEffect(() => {
    if (!isQuickAddOpen && !isMoreOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsQuickAddOpen(false)
        setIsMoreOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isQuickAddOpen, isMoreOpen])

  return (
    <div className="min-h-screen text-givie-text">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-givie-light-blue bg-white/80 px-5 py-7 backdrop-blur md:flex md:flex-col">        <div className="mb-8 flex items-center gap-2 px-2">
          <Sparkles className="text-givie-blue" size={28} />

          <div>
            <p className="text-2xl font-bold text-givie-navy">Givie</p>
            <p className="text-xs text-givie-muted">
              Your little giveaway space
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsQuickAddOpen(true)}
          className="mb-7 flex items-center justify-center gap-2 rounded-xl bg-givie-blue px-4 py-3 font-semibold text-white transition-colors hover:bg-givie-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-teal"
        >
          <Plus size={19} />
          Quick Add
        </button>

        <nav className="flex flex-col gap-2">
          {navigationItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-givie-light-blue font-semibold text-givie-navy'
                      : 'font-medium text-givie-muted hover:bg-givie-light-blue/60 hover:text-givie-navy'
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-givie-muted transition-colors hover:bg-givie-light-blue/60 hover:text-givie-navy"
        >
          <LogOut size={19} />
          Log out
        </button>

        <div className="mt-auto rounded-2xl bg-givie-lavender/70 p-4">
          <p className="text-sm font-semibold text-givie-navy">
            Little by little ♡
          </p>
          <p className="mt-1 text-xs text-givie-muted">
            Keep track of your lovely finds.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative min-h-screen pb-24 md:ml-64 md:pb-8">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-givie-light-blue bg-white/80 px-5 py-4 backdrop-blur md:hidden">          <div className="flex items-center gap-2">
            <Sparkles className="text-givie-blue" size={23} />
            <span className="text-xl font-bold text-givie-navy">Givie</span>
          </div>

          <button
            type="button"
            onClick={() => setIsMoreOpen(!isMoreOpen)}
            className="rounded-xl p-2 text-givie-muted transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
            aria-label="More navigation"
            aria-expanded={isMoreOpen}
          >
            <MoreHorizontal size={24} />
          </button>
        </header>

        {/* Mobile More Menu */}
        {isMoreOpen && (
          <>
            {/* พื้นหลังโปร่งใส กดข้างนอกเพื่อปิดเมนู */}
            <div
              className="fixed inset-0 z-30 md:hidden"
              onClick={() => setIsMoreOpen(false)}
              aria-hidden="true"
            />

            <div className="absolute right-4 top-16 z-40 w-52 rounded-2xl border border-givie-light-blue bg-white p-2 shadow-lg md:hidden">
              {secondaryItems.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                        isActive
                          ? 'bg-givie-light-blue font-semibold text-givie-navy'
                          : 'text-givie-muted hover:bg-givie-light-blue/60'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                )
              })}

              <div className="my-1 border-t border-givie-light-blue" />
              <button
                type="button"
                onClick={() => supabase.auth.signOut()}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-givie-muted transition-colors hover:bg-givie-light-blue/60"
              >
                <LogOut size={18} />
                Log out
              </button>
            </div>
          </>
        )}

        {/* แต่ละหน้าใส่ max-width และ padding ของตัวเองแล้ว */}
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-givie-light-blue bg-white/95 px-1 py-2 backdrop-blur md:hidden">
        {primaryItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex min-w-0 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] transition-colors ${
                  isActive
                    ? 'bg-givie-light-blue font-semibold text-givie-navy'
                    : 'font-medium text-givie-muted'
                }`
              }
            >
              <Icon size={21} />
              {item.label}
            </NavLink>
          )
        })}

        <button
          type="button"
          onClick={() => setIsQuickAddOpen(true)}
          className="flex min-w-0 flex-col items-center gap-1 px-2 py-1 text-[10px] font-semibold text-givie-navy"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-givie-blue text-white">
            <Plus size={21} />
          </span>
          Add
        </button>
      </nav>

      {/* Quick Add Modal - Initial Version */}
      {isQuickAddOpen && (
        <QuickAddModal onClose={() => setIsQuickAddOpen(false)} />
      )}
    </div>
  )
}

export default MainLayout