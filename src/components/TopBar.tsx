"use client";

import { useAuth } from "@/lib/auth-context";
import { Menu, LogOut, User, Shield } from "lucide-react";

export function TopBar({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu button */}
        <div className="flex items-center gap-4 lg:hidden">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Open menu"
            aria-expanded="false"
            disabled={!onMenuClick}
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Right: User info and logout */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <User className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <div className="text-left">
              <p className="text-sm font-medium text-slate-900">{user?.name || "Admin"}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role || "admin"}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}