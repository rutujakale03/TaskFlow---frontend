import React from "react";
import { Search, Calendar, Menu, LogOut, ShieldCheck, User } from "lucide-react";

export default function TopNav({
  title,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  user,
  onLogout,
}) {
  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-20 bg-cream-50/90 backdrop-blur-md border-b border-cream-200 px-4 sm:px-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="p-2 rounded-lg text-forest-800 hover:bg-cream-200 lg:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-forest-900">
              {title}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-gold-600" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <div className="relative flex-1 sm:w-60 md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks by title..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-cream-200 rounded-xl focus:outline-none focus:border-forest-800"
            />
          </div>

          <div className="flex items-center gap-2.5 pl-3 border-l border-cream-200">
            <div className="w-9 h-9 rounded-full bg-forest-800 text-gold-400 flex items-center justify-center font-semibold text-sm">
              {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className="hidden md:block text-left">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-forest-900">
                  {user?.full_name}
                </p>
                <span
                  className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                    isAdmin
                      ? "bg-gold-100 text-gold-600"
                      : "bg-forest-50 text-forest-800"
                  }`}
                >
                  {user?.role}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>

            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
