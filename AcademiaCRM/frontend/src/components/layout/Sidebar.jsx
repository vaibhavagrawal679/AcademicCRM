import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, GitBranch, Brain, Mail,
  CheckSquare, Calendar, FileText, BarChart3, Bell,
  GraduationCap, LogOut, ChevronRight, Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import clsx from 'clsx';

const navGroups = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/leads',            icon: Users,           label: 'Leads' },
      { to: '/pipeline',         icon: GitBranch,       label: 'Sales Pipeline' },
    ],
  },
  {
    label: 'AI Tools',
    items: [
      { to: '/ai-intelligence',  icon: Brain,           label: 'AI Intelligence',    badge: 'AI' },
      { to: '/outreach',         icon: Mail,            label: 'Outreach Generator', badge: 'AI' },
    ],
  },
  {
    label: 'Activities',
    items: [
      { to: '/follow-ups',       icon: CheckSquare,     label: 'Follow-Ups' },
      { to: '/meetings',         icon: Calendar,        label: 'Meetings' },
      { to: '/proposals',        icon: FileText,        label: 'Proposals' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/reports',          icon: BarChart3,       label: 'Reports' },
      { to: '/notifications',    icon: Bell,            label: 'Notifications' },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const getUnreadCount = useDataStore((s) => s.getUnreadCount);
  const unread = getUnreadCount();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={clsx(
        'fixed top-0 left-0 h-screen z-30 flex flex-col bg-slate-950/50 backdrop-blur-lg border-r border-slate-800/40',
        'transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-[260px]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-850 flex-shrink-0">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-lg shadow-violet-600/30 flex-shrink-0">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300 whitespace-nowrap">AcademiaCRM</div>
            <div className="text-[9px] font-medium tracking-wider text-slate-500 uppercase whitespace-nowrap">Sales Intelligence</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1.5">
            {!collapsed && (
              <div className="px-3 text-[9px] font-bold uppercase tracking-widest text-slate-500/80">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map(({ to, icon: Icon, label, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    clsx('nav-item group relative', isActive && 'active')
                  }
                  title={collapsed ? label : undefined}
                >
                  <div className="relative flex-shrink-0">
                    <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:scale-110" />
                    {/* Notification dot for notifications */}
                    {to === '/notifications' && unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full notification-dot border border-slate-900" />
                    )}
                  </div>
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-sm tracking-wide">{label}</span>
                      {badge === 'AI' && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 bg-violet-500/15 text-violet-300 text-[9px] font-bold rounded-full border border-violet-500/20">
                          <Sparkles className="w-2.5 h-2.5" />AI
                        </span>
                      )}
                      {to === '/notifications' && unread > 0 && (
                        <span className="ml-auto px-1.5 py-0.5 bg-gradient-to-r from-rose-500 to-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center shadow-md shadow-rose-500/20">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User & Collapse */}
      <div className="border-t border-slate-850 p-3 space-y-2 flex-shrink-0 bg-slate-950/30">
        {/* User profile */}
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-900/40 border border-slate-800/30">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shadow-md flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'Admin User'}</div>
              <div className="text-[10px] text-slate-500 font-medium truncate">{user?.role || 'Administrator'}</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={clsx(
            'nav-item w-full text-rose-400 hover:text-rose-350 hover:bg-rose-550/10 border-transparent hover:border-rose-500/10',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="w-4.5 h-4.5" />
          {!collapsed && <span className="font-semibold">Logout</span>}
        </button>
        <button
          onClick={onToggle}
          className="nav-item w-full justify-center text-slate-500 hover:text-slate-300 border-transparent"
        >
          <ChevronRight className={clsx('w-4.5 h-4.5 transition-transform duration-300', collapsed ? 'rotate-0' : 'rotate-180')} />
        </button>
      </div>
    </aside>
  );
}
