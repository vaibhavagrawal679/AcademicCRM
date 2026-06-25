import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Sun, Moon, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import clsx from 'clsx';

// Map route paths to human-readable titles
const pageTitles = {
  '/dashboard':       { title: 'Dashboard', subtitle: 'Welcome back! Here\'s your sales overview.' },
  '/leads':           { title: 'Lead Management', subtitle: 'Manage and track your institution leads.' },
  '/pipeline':        { title: 'Sales Pipeline', subtitle: 'Visual kanban board of your sales funnel.' },
  '/ai-intelligence': { title: 'AI Lead Intelligence', subtitle: 'AI-powered lead scoring and insights.' },
  '/outreach':        { title: 'AI Outreach Generator', subtitle: 'Generate personalized emails and proposals.' },
  '/follow-ups':      { title: 'Follow-Up Tracker', subtitle: 'Manage all pending and scheduled follow-ups.' },
  '/meetings':        { title: 'Meeting Management', subtitle: 'Schedule, track, and review meetings.' },
  '/proposals':       { title: 'Proposals', subtitle: 'Create and track your sales proposals.' },
  '/reports':         { title: 'Reports & Analytics', subtitle: 'Download and view performance reports.' },
  '/notifications':   { title: 'Notifications', subtitle: 'Stay updated on all CRM activities.' },
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const getUnreadCount = useDataStore((s) => s.getUnreadCount);
  const unread = getUnreadCount();

  const page = pageTitles[location.pathname] || { title: 'AcademiaCRM', subtitle: '' };

  return (
    <header className="h-16 bg-slate-950/30 backdrop-blur-md border-b border-slate-850/80 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Left: page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 lg:hidden transition-all duration-300"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm font-bold text-slate-100 leading-none tracking-wide">{page.title}</h1>
          <p className="text-[10px] font-semibold text-slate-500 mt-1">{page.subtitle}</p>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2.5 rounded-xl text-slate-450 hover:text-slate-200 hover:bg-slate-900/65 border border-transparent hover:border-slate-800/50 transition-all duration-300"
          aria-label="Notifications"
        >
          <Bell className="w-4.5 h-4.5" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-gradient-to-r from-rose-500 to-red-500 rounded-full text-[9px] font-extrabold text-white flex items-center justify-center shadow-md shadow-rose-500/20">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-3 pl-3 ml-2 border-l border-slate-800/80">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-lg border border-violet-400/20">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold text-slate-200">{user?.name || 'Admin'}</div>
            <div className="text-[9px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">{user?.role || 'Administrator'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
