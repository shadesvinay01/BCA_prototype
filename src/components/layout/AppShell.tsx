import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  Check,
  ChevronDown,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { BuildingFilter, DemoRole } from '../../types';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';
import { Badge, roleTone } from '../ui/Badge';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  visible: boolean;
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/admissions': 'Admissions',
  '/families': 'Students & Families',
  '/communications': 'Communications',
  '/staff': 'Staff & Coordination',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    data,
    role,
    persona,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    setRole,
    exitToWelcome,
    markAllNotificationsRead,
    resetAllDemoData,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: NavItem[] = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, visible: true },
    { to: '/admissions', label: 'Admissions', icon: FileCheck2, visible: permissions.canViewAdmissions },
    { to: '/families', label: 'Students & Families', icon: Users, visible: permissions.canViewFamilies },
    {
      to: '/communications',
      label: 'Communications',
      icon: MessageSquare,
      visible: permissions.canViewCommunications,
    },
    { to: '/staff', label: 'Staff', icon: UserCog, visible: permissions.canViewStaff },
    { to: '/reports', label: 'Reports', icon: BarChart3, visible: permissions.canViewReports },
    { to: '/settings', label: 'Settings', icon: Settings, visible: permissions.canManageSettings },
  ];

  const currentPageTitle = ROUTE_TITLES[location.pathname] ?? 'Overview';
  const unreadCount = data.notifications.filter((n) => !n.read).length;

  const globalResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const results: { id: string; title: string; subtitle: string; category: string; route: string }[] = [];

    if (permissions.canViewAdmissions) {
      data.applications
        .filter(
          (a) =>
            a.id.toLowerCase().includes(q) ||
            `${a.studentFirstName} ${a.studentLastName}`.toLowerCase().includes(q) ||
            a.parentName.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((a) => {
          results.push({
            id: a.id,
            title: `${a.studentFirstName} ${a.studentLastName} (${a.id})`,
            subtitle: `${a.gradeApplying} • ${a.building} • ${a.status}`,
            category: 'Application',
            route: `/admissions?focus=${encodeURIComponent(a.id)}`,
          });
        });
    }

    data.guardians
      .filter((g) => g.fullName.toLowerCase().includes(q) || g.email.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((g) => {
        results.push({
          id: g.id,
          title: g.fullName,
          subtitle: `${g.email} • ${g.building}`,
          category: 'Family',
          route: `/families?search=${encodeURIComponent(g.fullName)}`,
        });
      });

    if (permissions.canViewCommunications) {
      data.announcements
        .filter((ann) => ann.title.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((ann) => {
          results.push({
            id: ann.id,
            title: ann.title,
            subtitle: `${ann.status} • ${ann.building}`,
            category: 'Announcement',
            route: '/communications',
          });
        });
    }

    data.staff
      .filter((s) => s.name.toLowerCase().includes(q) || s.title.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((s) => {
        results.push({
          id: s.id,
          title: s.name,
          subtitle: `${s.title} • ${s.building}`,
          category: 'Staff',
          route: '/staff',
        });
      });

    return results.slice(0, 8);
  }, [
    data.announcements,
    data.applications,
    data.guardians,
    data.staff,
    permissions.canViewAdmissions,
    permissions.canViewCommunications,
    searchQuery,
  ]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <BrandLogo dark />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-3 pt-4 pb-2">
        <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Primary Navigation">
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-600/20 text-white border border-teal-500/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0 text-teal-400" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2.5">
        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">Active Demo Role</span>
            <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
          </div>
          <p className="mt-0.5 text-xs font-semibold text-white">{role}</p>
          <p className="text-[11px] text-slate-400 truncate">{persona.name}</p>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
          <span>AY {data.settings.academicYear}</span>
          <span>Built by {data.settings.builtBy}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Persistent Safe Demo Banner */}
      {data.settings.preferences.showDemoBanner && (
        <div className="no-print border-b border-teal-200/80 bg-teal-50/90 px-4 py-1.5">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-teal-900">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>
                DEMO ENVIRONMENT — Fictional data only. No real student or family information.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-950 underline-offset-2 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Demo Data
              </button>
              <button
                type="button"
                onClick={exitToWelcome}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900"
              >
                Demo Welcome
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Desktop Persistent Left Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 border-r border-slate-200 lg:block">
          <div className="sticky top-0 h-screen max-h-screen">{sidebarContent}</div>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden no-print">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">{sidebarContent}</div>
          </div>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Navigation Bar */}
          <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              {/* Left: Mobile drawer trigger + Breadcrumb & Title */}
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <span>BCA Connect</span>
                    <span>/</span>
                    <span className="text-slate-600 truncate">{currentPageTitle}</span>
                  </div>
                  <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg truncate">
                    {currentPageTitle}
                  </h1>
                </div>
              </div>

              {/* Right Controls: Search, Building Filter, Notifications, Profile */}
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                {/* Global Search */}
                <div ref={searchRef} className="relative hidden md:block w-56 lg:w-64">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search students, IDs, families..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  />
                  {searchFocused && searchQuery.trim().length >= 2 && (
                    <div className="absolute left-0 right-0 top-10 z-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-panel">
                      {globalResults.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-slate-500">
                          No matching records for &ldquo;{searchQuery}&rdquo;
                        </div>
                      ) : (
                        globalResults.map((res) => (
                          <button
                            key={`${res.category}-${res.id}`}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              setSearchQuery('');
                              navigate(res.route);
                            }}
                            className="flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-slate-900">
                                {res.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">{res.subtitle}</p>
                            </div>
                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {res.category}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Global Building Selector */}
                <div className="relative flex items-center">
                  <Building2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
                  <select
                    aria-label="Filter by building"
                    value={selectedBuilding}
                    onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
                    className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  >
                    <option value="All">All Buildings</option>
                    <option value="BCA Building A">BCA Building A</option>
                    <option value="BCA Building B">BCA Building B</option>
                    <option value="BCA Building C">BCA Building C</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
                </div>

                {/* Notification Bell */}
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((prev) => !prev)}
                    className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    aria-label="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-600 ring-2 ring-white" />
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-slate-200 bg-white shadow-panel">
                      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-slate-900">
                          Demo Notifications ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-[11px] font-medium text-teal-700 hover:text-teal-800"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {data.notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(n.route);
                            }}
                            className={`w-full px-3.5 py-2.5 text-left hover:bg-slate-50 ${
                              !n.read ? 'bg-teal-50/30' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-slate-900">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500">{n.detail}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Profile + Quick Role Switcher */}
                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-left hover:bg-slate-50"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-navy-900 text-[11px] font-semibold text-white">
                      {persona.initials}
                    </div>
                    <div className="hidden sm:block leading-tight">
                      <div className="text-xs font-semibold text-slate-900">{persona.name}</div>
                      <div className="text-[10px] text-slate-500">{role}</div>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-panel">
                      <div className="border-b border-slate-100 px-2.5 py-2">
                        <p className="text-xs font-semibold text-slate-900">{persona.name}</p>
                        <p className="text-[11px] text-slate-500">{persona.title}</p>
                        <div className="mt-1.5">
                          <Badge tone={roleTone(role)} dot>
                            {role}
                          </Badge>
                        </div>
                      </div>

                      <div className="py-1.5">
                        <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Switch Demo Role
                        </p>
                        {(['Administrator', 'Admissions Staff', 'Communication Staff'] as DemoRole[]).map(
                          (r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                setRole(r);
                                setProfileOpen(false);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                            >
                              <span>{r}</span>
                              {role === r && <Check className="h-3.5 w-3.5 text-teal-600" />}
                            </button>
                          )
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-1.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            setConfirmResetOpen(true);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset Demo Data
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            exitToWelcome();
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Demo Welcome Screen
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetAllDemoData}
        title="Reset Fictional Demo Dataset?"
        message="This will restore all applications, family records, announcements, tasks, and academy settings back to the original BCA Connect demonstration baseline."
        confirmLabel="Restore Baseline Data"
        danger={false}
      />
    </div>
  );
};
