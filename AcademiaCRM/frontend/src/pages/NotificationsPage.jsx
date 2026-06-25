import React, { useState } from 'react';
import {
  Bell, Check, Eye, Trash2, ShieldAlert,
  UserPlus, Calendar, FileText, Trophy, ArrowRight, AlertTriangle, Sparkles
} from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

export default function NotificationsPage() {
  const notifications = useDataStore((s) => s.notifications);
  const markNotificationRead = useDataStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useDataStore((s) => s.markAllNotificationsRead);

  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'read'

  // --- Filter Notifications ---
  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const getIcon = (iconName, priority) => {
    const iconClass = `w-4 h-4 ${
      priority === 'high' ? 'text-rose-400' : priority === 'medium' ? 'text-amber-400' : 'text-slate-400'
    }`;

    switch (iconName) {
      case 'UserPlus':
        return <UserPlus className={iconClass} />;
      case 'Calendar':
        return <Calendar className={iconClass} />;
      case 'CheckCircle':
        return <Check className={`w-4 h-4 text-emerald-400`} />;
      case 'AlertTriangle':
        return <AlertTriangle className={iconClass} />;
      case 'Trophy':
        return <Trophy className="w-4 h-4 text-amber-400 animate-bounce" />;
      case 'ArrowRight':
        return <ArrowRight className={iconClass} />;
      default:
        return <Bell className={iconClass} />;
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
    toast.success('All notifications marked as read');
  };

  const handleMarkRead = (id) => {
    markNotificationRead(id);
    toast.success('Notification marked as read');
  };

  const triggerTestNotification = () => {
    const store = useDataStore.getState();
    const testNotifs = [
      {
        type: 'deal_closed',
        title: 'New Deal Closed! 🎉',
        message: 'BITS Pilani accepted AI & ML Program proposal. Value: ₹3,20,000',
        priority: 'high',
        icon: 'Trophy',
      },
      {
        type: 'followup_due',
        title: 'Immediate Follow-up',
        message: 'High priority follow-up call with VIT Vellore is due in 30 minutes',
        priority: 'high',
        icon: 'AlertTriangle',
      },
      {
        type: 'meeting',
        title: 'Meeting Link Added',
        message: 'Rahul Sharma added a Google Meet link for IIT Bombay discussion',
        priority: 'medium',
        icon: 'Calendar',
      }
    ];

    const randomNotif = testNotifs[Math.floor(Math.random() * testNotifs.length)];
    store.addNotification(randomNotif);
    toast('New notification triggered!', { icon: '🔔' });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-brand-500" />
            Notifications Center
          </h1>
          <p className="text-sm text-slate-400">
            Track assignment alerts, overdue actions, completed proposals, and milestones.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={triggerTestNotification}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Simulate Alert
          </button>
          {notifications.some((n) => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-lg shadow-brand-600/20"
            >
              <Check className="w-3.5 h-3.5" />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* Main Panel */}
      <div className="glass-card overflow-hidden">
        {/* Filter bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-700/50 bg-slate-900/40">
          <div className="flex gap-1">
            {['all', 'unread', 'read'].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition-colors ${
                  filter === t
                    ? 'bg-slate-800 text-brand-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Showing {filteredNotifications.length} of {notifications.length} notifications
          </span>
        </div>

        {/* Notifications List */}
        <div className="divide-y divide-slate-800">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-300">No notifications found</h3>
              <p className="text-xs text-slate-500 mt-1">You are all caught up!</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 flex gap-4 items-start transition-colors relative group ${
                  notif.read ? 'bg-transparent' : 'bg-slate-800/15 border-l-2 border-brand-500'
                }`}
              >
                {/* Icon wrapper */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    notif.read ? 'bg-slate-800/40 border border-slate-700/40' : 'bg-slate-850 border border-slate-750'
                  }`}
                >
                  {getIcon(notif.icon, notif.priority)}
                </div>

                {/* Body */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`text-xs font-semibold ${notif.read ? 'text-slate-400' : 'text-slate-100'}`}>
                      {notif.title}
                    </h4>
                    <span className="text-[10px] text-slate-500 flex-shrink-0">
                      {format(parseISO(notif.time), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{notif.message}</p>
                </div>

                {/* Actions overlay */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!notif.read && (
                    <button
                      onClick={() => handleMarkRead(notif.id)}
                      title="Mark as read"
                      className="p-1 rounded bg-slate-800 hover:bg-slate-750 text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Notification Preferences Alert Card */}
      <div className="p-4 rounded-lg bg-violet-950/10 border border-violet-500/10 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-violet-400 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-violet-300">System Notification Routing</h4>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            AI intelligence automatically triggers follow-up alerts and score recalculations. Real-time updates
            are broadcasted via the global notifications store. Setup email delivery in the settings panel.
          </p>
        </div>
      </div>
    </div>
  );
}
