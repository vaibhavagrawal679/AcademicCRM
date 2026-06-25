import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import {
  BarChart3, FileText, Download, Calendar, Filter,
  Users, Trophy, TrendingUp, DollarSign, RefreshCw
} from 'lucide-react';
import { useDataStore, LEAD_SOURCES, EXECUTIVES } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';

const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#64748B'];

export default function ReportsPage() {
  const leads = useDataStore((s) => s.leads);
  const proposals = useDataStore((s) => s.proposals);
  const meetings = useDataStore((s) => s.meetings);

  const [activeTab, setActiveTab] = useState('executives'); // 'executives' | 'sources' | 'programs'
  const [timeRange, setTimeRange] = useState('all'); // '30days' | 'quarter' | 'all'
  const [selectedExecutive, setSelectedExecutive] = useState('all');

  // --- Filtering ---
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (selectedExecutive !== 'all' && l.assignedExecutive !== selectedExecutive) return false;
      return true;
    });
  }, [leads, selectedExecutive]);

  // --- Calculations for KPIs ---
  const stats = useMemo(() => {
    const total = filteredLeads.length;
    const active = filteredLeads.filter((l) => !['Closed Won', 'Closed Lost'].includes(l.leadStatus)).length;
    const won = filteredLeads.filter((l) => l.leadStatus === 'Closed Won').length;
    const lost = filteredLeads.filter((l) => l.leadStatus === 'Closed Lost').length;
    
    // Revenue is calculated from proposals of accepted status for matching leads
    const wonLeadNames = filteredLeads.filter((l) => l.leadStatus === 'Closed Won').map(l => l.institutionName);
    const revenue = proposals
      .filter((p) => p.status === 'Accepted' && wonLeadNames.includes(p.institution))
      .reduce((sum, p) => sum + p.pricing, 0);

    const conversionRate = total ? Math.round((won / total) * 100) : 0;
    const avgDealSize = won ? Math.round(revenue / won) : 0;

    return { total, active, won, lost, revenue, conversionRate, avgDealSize };
  }, [filteredLeads, proposals]);

  // --- Data for Sales Executives Tab ---
  const execPerformanceData = useMemo(() => {
    return EXECUTIVES.map((exec) => {
      const execLeads = leads.filter((l) => l.assignedExecutive === exec);
      const total = execLeads.length;
      const won = execLeads.filter((l) => l.leadStatus === 'Closed Won').length;
      const lost = execLeads.filter((l) => l.leadStatus === 'Closed Lost').length;
      const inProgress = total - won - lost;

      const wonLeadNames = execLeads.filter((l) => l.leadStatus === 'Closed Won').map(l => l.institutionName);
      const revenue = proposals
        .filter((p) => p.status === 'Accepted' && wonLeadNames.includes(p.institution))
        .reduce((sum, p) => sum + p.pricing, 0);

      const conversion = total ? Math.round((won / total) * 100) : 0;

      return {
        name: exec,
        Leads: total,
        'Closed Won': won,
        Revenue: revenue,
        'Conversion %': conversion,
        inProgress,
      };
    }).sort((a, b) => b.Revenue - a.Revenue);
  }, [leads, proposals]);

  // --- Data for Lead Sources Tab ---
  const leadSourcesData = useMemo(() => {
    return LEAD_SOURCES.map((source, i) => {
      const count = filteredLeads.filter((l) => l.leadSource === source).length;
      return {
        name: source,
        value: count,
        color: COLORS[i % COLORS.length]
      };
    }).filter(d => d.value > 0);
  }, [filteredLeads]);

  // --- Data for Program Interests Tab ---
  const programData = useMemo(() => {
    const map = {};
    filteredLeads.forEach((l) => {
      if (!map[l.programInterest]) {
        map[l.programInterest] = { name: l.programInterest, count: 0, revenue: 0 };
      }
      map[l.programInterest].count += 1;
      
      if (l.leadStatus === 'Closed Won') {
        const leadProp = proposals.find(p => p.institution === l.institutionName && p.status === 'Accepted');
        if (leadProp) {
          map[l.programInterest].revenue += leadProp.pricing;
        }
      }
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [filteredLeads, proposals]);

  // --- Mock Monthly Registration Trend ---
  const trendData = [
    { month: 'Jan', Leads: 15, Revenue: 380000 },
    { month: 'Feb', Leads: 22, Revenue: 480000 },
    { month: 'Mar', Leads: 35, Revenue: 850000 },
    { month: 'Apr', Leads: 28, Revenue: 620000 },
    { month: 'May', Leads: 42, Revenue: 980000 },
    { month: 'Jun', Leads: 50, Revenue: 1350000 },
  ];

  const handleExport = (type) => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: `Preparing ${type} export...`,
        success: `Report successfully exported as ${type}!`,
        error: 'Failed to export report.',
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-500" />
            Performance Reports
          </h1>
          <p className="text-sm text-slate-400">
            Real-time sales analytics, executive performance, and conversion metrics.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5" />
            <span>Executive:</span>
            <select
              value={selectedExecutive}
              onChange={(e) => setSelectedExecutive(e.target.value)}
              className="bg-transparent border-none text-slate-200 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-800">All Executives</option>
              {EXECUTIVES.map((exec) => (
                <option key={exec} value={exec} className="bg-slate-800">{exec}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5" />
            <span>Range:</span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-transparent border-none text-slate-200 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-800">All-Time</option>
              <option value="quarter" className="bg-slate-800">This Quarter</option>
              <option value="30days" className="bg-slate-800">Last 30 Days</option>
            </select>
          </div>

          <button
            onClick={() => handleExport('PDF')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-lg shadow-brand-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-brand-600/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Total Leads</div>
            <div className="text-lg font-bold text-slate-100">{stats.total}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">{stats.active} Active Leads</div>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Deals Closed</div>
            <div className="text-lg font-bold text-slate-100">{stats.won}</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">+{stats.conversionRate}% Conv. Rate</div>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Closed Revenue</div>
            <div className="text-lg font-bold text-slate-100">₹{(stats.revenue / 100000).toFixed(1)}L</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Avg: ₹{(stats.avgDealSize / 100000).toFixed(1)}L/deal</div>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Meetings Met</div>
            <div className="text-lg font-bold text-slate-100">
              {meetings.filter(m => m.status === 'Completed').length}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Out of {meetings.length} scheduled</div>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-700/50">
        <button
          onClick={() => setActiveTab('executives')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-colors ${
            activeTab === 'executives'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Executive Performance
        </button>
        <button
          onClick={() => setActiveTab('sources')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-colors ${
            activeTab === 'sources'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Lead Acquisition & Sources
        </button>
        <button
          onClick={() => setActiveTab('programs')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-colors ${
            activeTab === 'programs'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Program Interest & Revenue
        </button>
      </div>

      {/* Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart / Report */}
        <div className="lg:col-span-2 glass-card p-5 space-y-4">
          {activeTab === 'executives' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">Revenue Contribution by Executive</h3>
                <span className="text-[11px] text-slate-500">Sorted by revenue</span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={execPerformanceData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} tickFormatter={(v) => `₹${v/100000}L`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
                    labelClassName="text-slate-200 font-semibold text-xs"
                    formatter={(v) => [`₹${(v/100000).toFixed(1)} Lakhs`, 'Revenue']}
                  />
                  <Bar dataKey="Revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </>
          )}

          {activeTab === 'sources' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">Lead Sources Breakdown</h3>
                <span className="text-[11px] text-slate-500">All active channels</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={leadSourcesData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {leadSourcesData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
                      formatter={(v) => [v, 'Leads']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {leadSourcesData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between p-2 rounded bg-slate-800/30 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-300 font-medium">{item.name}</span>
                      </div>
                      <span className="text-slate-100 font-bold">{item.value} leads</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'programs' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">Demand by Program Interest</h3>
                <span className="text-[11px] text-slate-500">Lead counts</span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={programData.slice(0, 7)} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#64748B" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={10} width={120} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
                    labelClassName="text-slate-200 font-semibold text-xs"
                  />
                  <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} name="Lead Count" maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </>
          )}
        </div>

        {/* Side Stats Panel */}
        <div className="glass-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200">Performance Summary</h3>
          
          <div className="space-y-4">
            {/* Monthly Trend Mini Area Chart */}
            <div className="p-3 rounded-lg bg-slate-800/20 border border-slate-700/30">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-300">Revenue Growth Trend</span>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +25%
                </span>
              </div>
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
                    formatter={(v) => [`₹${v/100000}L`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="Revenue" stroke="#10B981" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick stats list */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400">Total Pipeline Value</span>
                <span className="text-slate-200 font-semibold">₹18.4L</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400">Active Proposals</span>
                <span className="text-slate-200 font-semibold">
                  {proposals.filter(p => ['Sent', 'Under Review'].includes(p.status)).length} draft/sent
                </span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400">Lead-to-Meeting Conversion</span>
                <span className="text-slate-200 font-semibold">58%</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-2">
                <span className="text-slate-400">Top Performing Program</span>
                <span className="text-brand-400 font-semibold">AI & ML Training</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Table showing Full Leaderboard */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-200">Sales Executive Leaderboard</h3>
          <button
            onClick={() => handleExport('CSV')}
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand-400 hover:text-brand-300"
          >
            <Download className="w-3.5 h-3.5" /> CSV Export
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-700/50 text-slate-400 font-medium">
                <th className="py-3 px-4">Sales Executive</th>
                <th className="py-3 px-4">Total Leads</th>
                <th className="py-3 px-4">Deals Closed Won</th>
                <th className="py-3 px-4">Leads in Progress</th>
                <th className="py-3 px-4">Conversion Rate</th>
                <th className="py-3 px-4 text-right">Revenue Contributed</th>
              </tr>
            </thead>
            <tbody>
              {execPerformanceData.map((exec, idx) => (
                <tr key={exec.name} className="border-b border-slate-800 hover:bg-slate-800/20 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-200">{exec.name}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{exec.Leads} leads</td>
                  <td className="py-3 px-4 text-slate-300">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      🏆 {exec['Closed Won']} won
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{exec.inProgress} active</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-brand-500 h-full" style={{ width: `${exec['Conversion %']}%` }} />
                      </div>
                      <span className="text-slate-300 font-medium">{exec['Conversion %']}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-400">
                    ₹{(exec.Revenue / 100000).toFixed(2)}L
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
