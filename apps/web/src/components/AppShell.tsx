"use client";

import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Compass,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sigma,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { useStudyContext } from "./StudyContext";

const ACADEMY_ITEMS = [
  { href: "/learn", label: "Learn Academy", icon: GraduationCap, exact: true },
  { href: "/learn/basic-mathematics", label: "Basic Math (SIM1001)", icon: Sigma, exact: false },
  { href: "/learn/calculus", label: "Calculus I (Stewart)", icon: Activity, exact: false },
  { href: "/learn/statistics", label: "Statistics (W1–W10)", icon: BarChart3, exact: false },
];

const WORKSPACE_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/courses", label: "My Courses", icon: BookOpen, exact: false },
  { href: "/library", label: "Learning Library", icon: Library, exact: false },
  { href: "/coursework", label: "Coursework & Guides", icon: FolderKanban, exact: false },
  { href: "/workspace", label: "Study Workspace", icon: Compass, exact: false },
  { href: "/tutor", label: "AI Tutor", icon: Bot, exact: false },
  { href: "/math", label: "Mathematics Workshop", icon: Sigma, exact: false },
  { href: "/recall", label: "Active Recall", icon: CheckSquare, exact: false },
  { href: "/practice", label: "Practice Questions", icon: HelpCircle, exact: false },
  { href: "/flashcards", label: "Flashcards", icon: Layers, exact: false },
  { href: "/notes", label: "Revision Notes", icon: FileText, exact: false },
  { href: "/assignments", label: "Assignments", icon: ClipboardList, exact: false },
  { href: "/calendar", label: "Academic Calendar", icon: Calendar, exact: false },
  { href: "/planner", label: "Study Planner", icon: CalendarClock, exact: false },
  { href: "/analytics", label: "Academic Analytics", icon: BarChart3, exact: false },
  { href: "/knowledge-graph", label: "Knowledge Graph", icon: Network, exact: false },
  { href: "/skills", label: "Study Skills", icon: Sparkles, exact: false },
  { href: "/settings", label: "Settings", icon: Settings, exact: false },
];

const ALL_NAV = [...ACADEMY_ITEMS, ...WORKSPACE_ITEMS];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeCourseName, theme, toggleTheme } = useStudyContext();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    router.push(`/library?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  const isActive = (item: { href: string; exact: boolean }) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const currentLabel =
    ALL_NAV.find((n) => isActive(n))?.label ??
    (pathname.startsWith("/learn/basic-mathematics/")
      ? "Basic Mathematics Lesson"
      : pathname.startsWith("/learn/calculus/")
        ? "Calculus I Lesson"
        : pathname.startsWith("/learn/statistics/")
          ? "Statistics Lesson"
          : "Course");

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)] overflow-x-clip">
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col h-full">
            <div className="h-12 px-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <Link
                href="/learn"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold tracking-tight flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />
                <span>Visual Study</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
              <div className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Visual Academy
                </div>
                {ACADEMY_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-lg transition-colors ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
              <div className="space-y-0.5 pt-2 border-t border-[var(--border-subtle)]">
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Workspace
                </div>
                {WORKSPACE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 text-[13px] rounded-md transition-colors ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>
            <div className="p-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] w-full"
              >
                {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Persistent Collapsible Desktop Sidebar */}
      <aside
        className={`hidden md:flex shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex-col transition-all duration-150 ${
          collapsed ? "w-14" : "w-60"
        }`}
      >
        <div className="h-12 px-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          {!collapsed && (
            <Link href="/learn" className="text-sm font-semibold tracking-tight truncate flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />
              <span>Visual Study</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
          {/* Primary Visual Academy Section */}
          <div className="space-y-0.5">
            {!collapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Visual Academy
              </div>
            )}
            {ACADEMY_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-lg transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>

          {/* Moodle Study Workspace Section */}
          <div className="space-y-0.5 pt-2 border-t border-[var(--border-subtle)]">
            {!collapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Workspace
              </div>
            )}
            {WORKSPACE_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 text-[13px] rounded-md transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] w-full"
          >
            {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {!collapsed && <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 px-3 sm:px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] truncate min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-1.5 -ml-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link href="/learn" className="hover:text-[var(--accent)] transition shrink-0">
              Academy
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-medium truncate">
              {currentLabel}
            </span>
            {activeCourseName && (
              <>
                <span>·</span>
                <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)] truncate max-w-xs">
                  {activeCourseName}
                </span>
              </>
            )}
          </div>

          <form onSubmit={handleGlobalSearch} className="relative w-36 sm:w-64 max-w-xs shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search courses, PDFs, notes..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </form>
        </header>

        <main className="flex-1 p-5 sm:p-7 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
