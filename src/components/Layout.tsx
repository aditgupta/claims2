import { cn } from '@/lib/utils'
import { CURRENT_USER } from '@/data/mock'
import {
  Bell,
  Search,
  ShieldCheck,
  LayoutList,
  FileClock,
  Gauge,
  Settings,
  Scale,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

function Header() {
  return (
    <header className="h-14 border-b border-stone-200 bg-white px-4 flex items-center gap-3 sticky top-0 z-20">
      <Link to="/claims" className="flex items-center gap-2 pr-3 border-r border-stone-200 h-full">
        <div className="h-7 w-7 rounded-md bg-amber-500 grid place-items-center text-white">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <span className="font-semibold text-stone-900 tracking-tight">Claims2</span>
      </Link>

      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
        <input
          placeholder="Search claims, claimants, policies…"
          className="h-9 w-full rounded-md border border-stone-200 bg-stone-50 pl-8 pr-3 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button className="relative h-9 w-9 grid place-items-center rounded-md hover:bg-stone-100">
          <Bell className="h-4 w-4 text-stone-600" />
          <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-amber-500" />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-stone-200 h-9">
          <div className="h-7 w-7 rounded-full bg-stone-900 text-white text-xs grid place-items-center">
            {CURRENT_USER.full_name
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div className="text-right leading-tight">
            <div className="text-xs font-medium text-stone-900">{CURRENT_USER.full_name}</div>
            <div className="text-[10px] text-stone-500">{CURRENT_USER.role}</div>
          </div>
        </div>
      </div>
    </header>
  )
}

function SidebarItem({
  to,
  icon,
  children,
}: {
  to: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-3 h-9 rounded-md text-sm',
          isActive
            ? 'bg-amber-50 text-amber-900 font-medium'
            : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
        )
      }
    >
      <span className="shrink-0">{icon}</span>
      {children}
    </NavLink>
  )
}

function Sidebar() {
  return (
    <aside className="w-60 shrink-0 border-r border-stone-200 bg-stone-50/50 p-3 flex flex-col gap-1">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 px-3 pt-1 pb-2">
        Workspace
      </div>
      <SidebarItem to="/claims" icon={<LayoutList className="h-4 w-4" />}>
        Claims Queue
      </SidebarItem>
      <SidebarItem to="/audit" icon={<FileClock className="h-4 w-4" />}>
        Audit Log
      </SidebarItem>
      <SidebarItem to="/metrics" icon={<Gauge className="h-4 w-4" />}>
        Metrics
      </SidebarItem>

      <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 px-3 pt-5 pb-2">
        Jurisdictions
      </div>
      <div className="px-3 flex flex-wrap gap-1.5">
        {CURRENT_USER.jurisdictions.map((j) => (
          <span
            key={j}
            className="inline-flex items-center gap-1 rounded-md bg-white border border-stone-200 px-2 py-0.5 text-xs text-stone-700"
          >
            <Scale className="h-3 w-3 text-stone-400" />
            {j}
          </span>
        ))}
      </div>

      <div className="mt-auto">
        <SidebarItem to="/settings" icon={<Settings className="h-4 w-4" />}>
          Settings
        </SidebarItem>
      </div>
    </aside>
  )
}

export function Layout() {
  const loc = useLocation()
  return (
    <div className="flex flex-col h-full bg-stone-50">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main key={loc.pathname} className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
