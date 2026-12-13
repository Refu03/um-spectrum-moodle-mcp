"use client";

import {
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
  HelpCircle,
  Layers,
  LayoutDashboard,
  Library,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sigma,
  Sparkles,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { useStudyContext } from "./StudyContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "My Courses", icon: BookOpen },
  { href: "/library", label: "Learning Library", icon: Library },
  { href: "/coursework", label: "Coursework & Guides", icon: FolderKanban },
  { href: "/workspace", label: "Study Workspace", icon: Compass },
  { href: "/tutor", label: "AI Tutor", icon: Bot },
  { href: "/math", label: "Mathematics Workshop", icon: Sigma },
  { href: "/recall", label: "Active Recall", icon: CheckSquare },
  { href: "/practice", label: "Practice Questions", icon: HelpCircle },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/notes", label: "Revision Notes", icon: FileText },
  { href: "/assignments", label: "Assignments", icon: ClipboardList },
  { href: "/calendar", label: "Academic Calendar", icon: Calendar },
  { href: "/planner", label: "Study Planner", icon: CalendarClock },
  { href: "/analytics", label: "Academic Analytics", icon: BarChart3 },
  { href: "/knowledge-graph", label: "Knowledge Graph", icon: Network },
  { href: "/skills", label: "Study Skills", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeCourseName, theme, toggleTheme } = useStudyContext();
  const [collapsed, setCollapsed] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    router.push(`/library?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Persistent Collapsible Sidebar */}
      <aside
        className={`shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col transition-all duration-150 ${
          collapsed ? "w-14" : "w-56"
        }`}
      >
        <div className="h-12 px-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          {!collapsed && (
            <Link href="/" className="text-sm font-semibold tracking-tight truncate">
              Moodle Study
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

        <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 text-[13px] rounded transition-colors ${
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
        </nav>

        <div className="p-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] w-full"
          >
            {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {!collapsed && <span>{theme === "light" ? "Dark theme" : "Light theme"}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 px-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] truncate">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-medium truncate">
              {NAV_ITEMS.find((n) =>
                n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)
              )?.label ?? "Course"}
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

          <form onSubmit={handleGlobalSearch} className="relative w-64 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search courses, PDFs, notes..."
              className="w-full pl-8 pr-3 py-1 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] focus:outline-none focus:border-[var(--accent)]"
            />
          </form>
        </header>

        <main className="flex-1 p-5 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
