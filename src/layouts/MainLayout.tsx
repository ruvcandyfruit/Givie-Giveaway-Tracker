
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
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
  X,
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

  return (
    <div className="min-h-screen bg-[#fffafc] text-[#51485f]">

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-pink-100 bg-white px-5 py-7 md:flex md:flex-col">
        <div className="mb-8 flex items-center gap-2 px-2">
          <Sparkles className="text-pink-400" size={28} />

          <div>
            <h1 className="text-2xl font-bold text-pink-500">
              Givie
            </h1>
            <p className="text-xs text-gray-400">
              Your little giveaway space
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="mb-7 flex items-center justify-center gap-2 rounded-xl bg-pink-400 px-4 py-3 font-semibold text-white transition hover:bg-pink-500"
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
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-pink-100 text-pink-600'
                      : 'text-gray-500 hover:bg-pink-50 hover:text-pink-500'
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto rounded-2xl bg-pink-50 p-4">
          <p className="text-sm font-semibold text-pink-500">
            Little by little ♡
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Keep track of your lovely finds.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen pb-24 md:ml-64 md:pb-8">

        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-pink-100 bg-white px-5 py-4 md:hidden">
          <div className="flex items-center gap-2">
            <Sparkles className="text-pink-400" size={23} />
            <span className="text-xl font-bold text-pink-500">
              Givie
            </span>
          </div>

          <button
            onClick={() => setIsMoreOpen(!isMoreOpen)}
            className="rounded-xl p-2 text-gray-500 hover:bg-pink-50"
            aria-label="More navigation"
            aria-expanded={isMoreOpen}
          >
            <MoreHorizontal size={24} />
          </button>
        </header>

        {/* Mobile More Menu */}
        {isMoreOpen && (
          <div className="absolute right-4 top-16 z-40 w-52 rounded-2xl border border-pink-100 bg-white p-2 shadow-lg md:hidden">
            {secondaryItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMoreOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                      isActive
                        ? 'bg-pink-100 text-pink-600'
                        : 'text-gray-500 hover:bg-pink-50'
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              )
            })}
          </div>
        )}

        <div className="mx-auto max-w-7xl px-5 py-7 md:px-10 md:py-10">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-pink-100 bg-white/95 px-1 py-2 backdrop-blur md:hidden">
        {primaryItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-medium ${
                  isActive ? 'text-pink-500' : 'text-gray-400'
                }`
              }
            >
              <Icon size={21} />
              {item.label}
            </NavLink>
          )
        })}

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="flex min-w-0 flex-col items-center gap-1 px-2 py-1 text-[10px] font-semibold text-pink-500"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-400 text-white">
            <Plus size={21} />
          </span>
          Add
        </button>
      </nav>


      {/* Quick Add Modal - Initial Version */}
      {isQuickAddOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4"
          onClick={() => setIsQuickAddOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-add-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="quick-add-title"
                className="text-xl font-bold text-pink-500"
              >
                Quick Add ♡
              </h2>

              <button
                onClick={() => setIsQuickAddOpen(false)}
                className="rounded-full p-2 text-gray-400 hover:bg-pink-50"
                aria-label="Close Quick Add"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-gray-500">
              Save your lovely giveaway finds in one place.
            </p>

            <div className="mt-6 rounded-2xl bg-pink-50 p-5 text-center">
              <Sparkles className="mx-auto mb-3 text-pink-400" size={30} />
              <p className="text-sm font-medium text-pink-500">
                Your Quick Add form is coming soon!
              </p>
              <p className="mt-2 text-xs text-gray-400">
                We will add URL saving in a later step.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default MainLayout
