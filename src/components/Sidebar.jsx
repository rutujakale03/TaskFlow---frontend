import React from "react";
import {
  LayoutDashboard,
  ListTodo,
  CircleDot,
  Clock,
  CheckCircle2,
  Users,
  Scale,
  X,
} from "lucide-react";

export default function Sidebar({
  activeNav,
  onSelectNav,
  stats,
  mobileOpen,
  onCloseMobile,
  isAdmin,
}) {
  const navItems = [
    { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard, count: null },
    { id: "All", label: "All Tasks", icon: ListTodo, count: stats.total },
    { id: "To Do", label: "To Do", icon: CircleDot, count: stats.todo },
    { id: "In Progress", label: "In Progress", icon: Clock, count: stats.in_progress },
    { id: "Done", label: "Completed", icon: CheckCircle2, count: stats.done },
    ...(isAdmin
      ? [{ id: "Team", label: "Team Members", icon: Users, count: null }]
      : []),
  ];

  const handleNavClick = (id) => {
    onSelectNav(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-forest-800 text-cream-50 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-6 py-6 border-b border-forest-700">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gold-500 text-forest-900 shadow-sm">
                <Scale className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Task<span className="text-gold-400">Flow</span>
                </h1>
                <p className="text-[11px] uppercase tracking-wider text-forest-100/70">
                  Vaultix Legal & Tech
                </p>
              </div>
            </div>
            <button
              onClick={onCloseMobile}
              className="lg:hidden text-cream-200 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="px-4 py-6 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-forest-700 text-white border-l-4 border-gold-400 shadow-sm"
                      : "text-forest-100/80 hover:bg-forest-700/50 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-gold-400" : "text-forest-100/60"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== null && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        isActive
                          ? "bg-gold-500 text-forest-900"
                          : "bg-forest-900/60 text-forest-100"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 m-4 rounded-xl bg-forest-900/70 border border-forest-700">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-forest-100/80 font-medium">Completion Rate</span>
            <span className="text-gold-400 font-bold">{stats.completion_rate}%</span>
          </div>
          <div className="w-full h-2 bg-forest-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-500 rounded-full transition-all duration-500"
              style={{ width: `${stats.completion_rate}%` }}
            />
          </div>
          <p className="text-[11px] text-forest-100/60 mt-2">
            {stats.done} of {stats.total} tasks completed
          </p>
        </div>
      </aside>
    </>
  );
}
