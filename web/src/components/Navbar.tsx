"use client";

import { useAuth } from "@/contexts/AuthContext";
import ConnectionStatus from "./ConnectionStatus";
import { Bell, LogOut, User } from "lucide-react";

interface Props {
  isConnected: boolean;
}

export default function Navbar({ isConnected }: Props) {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-30 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80">
      <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center border border-indigo-500/30">
            <Bell className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">
            Notification Hub
          </span>
        </div>

        <div className="flex items-center gap-6">
          <ConnectionStatus isConnected={isConnected} />

          {user && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-sm text-slate-300">{user.username}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
