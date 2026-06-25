import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, TrendingUp, Brain, Calendar,
  FileText, Trophy, Percent, IndianRupee,
  ArrowRight, Clock, AlertCircle, CheckCircle2,
} from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import KpiCard from '@/components/ui/KpiCard';
import Badge from '@/components/ui/Badge';
import LeadStatusPie from '@/components/charts/LeadStatusPie';
import MonthlyGrowthBar from '@/components/charts/MonthlyGrowthBar';
import ConversionFunnel from '@/components/charts/ConversionFunnel';
import SalesPerformanceBar from '@/components/charts/SalesPerformanceBar';
import { format, parseISO } from 'date-fns';

export default function DashboardPage() {
  const navigate = useNavigate();
  const getDashboardStats = useDataStore((s) => s.getDashboardStats);
  const leads = useDataStore((s) => s.leads);
  const meetings = useDataStore((s) => s.meetings);
  const followUps = useDataStore((s) => s.followUps);
  const proposals = useDataStore((s) => s.proposals);

  const stats = getDashboardStats();

  const kpis = [
    { title: 'Total Institutions',   value: stats.totalInstitutions,            icon: <Users className="w-5 h-5" />,         color: 'brand',   trend: '+3 this month', trendUp: true },
    { title: 'Active Leads',         value: stats.activeLeads,                  icon: <TrendingUp className="w-5 h-5" />,     color: 'violet',  trend: '+5 this week',  trendUp: true },
    { title: 'High Priority Leads',  value: stats.highPriorityLeads,            icon: <Brain className="w-5 h-5" />,          color: 'rose',    trend: 'Needs attention', trendUp: false },
    { title: 'Meetings Scheduled',   value: stats.meetingsScheduled,            icon: <Calendar className="w-5 h-5" />,       color: 'amber' },
    { title: 'Proposals Sent',       value: stats.proposalsSent,                icon: <FileText className="w-5 h-5" />,       color: 'cyan' },
    { title: 'Closed Deals',         value: stats.closedDeals,                  icon: <Trophy className="w-5 h-5" />,         color: 'emerald', trend: '+1 this month', trendUp: true },
    { title: 'Conversion Rate',      value: `${stats.conversionRate}%`,         icon: <Percent className="w-5 h-5" />,        color: 'brand' },
    { title: 'Revenue Generated',    value: `₹${(stats.revenueGenerated/100000).toFixed(1)}L`, icon: <IndianRupee className="w-5 h-5" />, color: 'emerald', trend: '+₹3.8L', trendUp: true },
  ];

  const recentLeads = [...leads].sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate)).slice(0, 5);
  const upcomingMeetings = meetings.filter((m) => m.status === 'Upcoming').slice(0, 4);
  const pendingFollowUps = followUps.filter((f) => f.status === 'Pending').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Lead Status Pie */}
        <div className="glass-card p-5 xl:col-span-1">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Lead Distribution</h3>
          <LeadStatusPie leads={leads} />
        </div>

        {/* Monthly Growth */}
        <div className="glass-card p-5 xl:col-span-1">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Monthly Lead Growth</h3>
          <MonthlyGrowthBar />
        </div>

        {/* Conversion Funnel */}
        <div className="glass-card p-5 xl:col-span-1">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Conversion Funnel</h3>
          <ConversionFunnel leads={leads} />
        </div>

        {/* Sales Performance */}
        <div className="glass-card p-5 xl:col-span-1">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Sales Performance</h3>
          <SalesPerformanceBar />
        </div>
      </div>

      {/* Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Leads */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300">Recent Leads</h3>
            <button onClick={() => navigate('/leads')} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentLeads.map((lead) => (
              <div key={lead.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-700/20 hover:bg-slate-700/40 transition-colors cursor-pointer"
                   onClick={() => navigate('/leads')}>
                <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0">
                  {lead.institutionName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate">{lead.institutionName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{lead.programInterest}</div>
                </div>
                <Badge status={lead.leadStatus} dot={false} />
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Meetings */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300">Upcoming Meetings</h3>
            <button onClick={() => navigate('/meetings')} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {upcomingMeetings.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">No upcoming meetings</p>
          ) : (
            <div className="space-y-3">
              {upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="p-3 rounded-lg bg-slate-700/20 hover:bg-slate-700/40 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                    <div className="text-xs font-semibold text-slate-200 truncate">{meeting.title}</div>
                  </div>
                  <div className="text-[11px] text-slate-500">{meeting.institutionName}</div>
                  <div className="text-[11px] text-violet-400 mt-1">{meeting.date} • {meeting.time} • {meeting.mode}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Follow-Ups */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300">Pending Follow-Ups</h3>
            <button onClick={() => navigate('/follow-ups')} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {pendingFollowUps.map((fu) => (
              <div key={fu.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-700/20 hover:bg-slate-700/40 transition-colors">
                <div className={`mt-0.5 flex-shrink-0 ${fu.priority === 'High' ? 'text-rose-400' : fu.priority === 'Medium' ? 'text-amber-400' : 'text-slate-400'}`}>
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate">{fu.institutionName}</div>
                  <div className="text-[11px] text-slate-500">{fu.type} • Due: {fu.dueDate}</div>
                </div>
                <Badge status={fu.priority} dot={false} className="text-[10px]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
