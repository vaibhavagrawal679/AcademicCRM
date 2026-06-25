import React, { useState } from 'react';
import { Brain, Sparkles, TrendingUp, AlertCircle, CheckCircle, Phone, Mail, Calendar, FileText, RefreshCw } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import clsx from 'clsx';

const NEXT_ACTIONS = {
  'New Lead':          { action: 'Send Introduction Email', icon: Mail,     color: 'text-blue-400',    bg: 'bg-blue-500/10' },
  'Contacted':         { action: 'Schedule a Meeting',      icon: Calendar, color: 'text-violet-400',  bg: 'bg-violet-500/10' },
  'Meeting Scheduled': { action: 'Prepare & Confirm Demo',  icon: CheckCircle, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  'Proposal Sent':     { action: 'Follow Up on Proposal',   icon: FileText, color: 'text-amber-400',   bg: 'bg-amber-500/10' },
  'Negotiation':       { action: 'Negotiate & Close Deal',  icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  'Closed Won':        { action: 'Onboard & Upsell',        icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  'Closed Lost':       { action: 'Re-engage in 60 Days',    icon: RefreshCw, color: 'text-slate-400',  bg: 'bg-slate-500/10' },
};

const INSIGHTS_MAP = {
  high_strength: 'High-enrollment institution — large revenue potential',
  placement:     'Strong placement focus — ideal for preparation programs',
  referral:      'Referred lead — 3x higher close probability',
  negotiation:   'In negotiation stage — likely to close within 2 weeks',
  linkedin:      'LinkedIn-sourced — engaged professional network',
  ai_ml:         'AI/ML program interest — premium offering available',
  closed_won:    '✅ Successfully converted — consider upsell opportunities',
  closed_lost:   '⚠️ Lost — schedule re-engagement for Q3',
  university:    'University partner — multiple program opportunities possible',
};

function getInsights(lead) {
  const insights = [];
  if (lead.studentStrength >= 10000) insights.push(INSIGHTS_MAP.high_strength);
  if (lead.programInterest?.includes('Placement')) insights.push(INSIGHTS_MAP.placement);
  if (lead.leadSource === 'Referral') insights.push(INSIGHTS_MAP.referral);
  if (lead.leadStatus === 'Negotiation') insights.push(INSIGHTS_MAP.negotiation);
  if (lead.leadSource === 'LinkedIn') insights.push(INSIGHTS_MAP.linkedin);
  if (lead.programInterest?.includes('AI')) insights.push(INSIGHTS_MAP.ai_ml);
  if (lead.leadStatus === 'Closed Won') insights.push(INSIGHTS_MAP.closed_won);
  if (lead.leadStatus === 'Closed Lost') insights.push(INSIGHTS_MAP.closed_lost);
  if (lead.institutionType === 'University') insights.push(INSIGHTS_MAP.university);
  return insights.slice(0, 3);
}

function ScoreRing({ score }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#EF4444' : score >= 55 ? '#F59E0B' : '#64748B';
  const label = score >= 80 ? 'High' : score >= 55 ? 'Medium' : 'Low';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-[72px] h-[72px]">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={radius} fill="none" stroke="#1E293B" strokeWidth="7" />
          <circle
            cx="36" cy="36" r={radius} fill="none"
            stroke={color} strokeWidth="7"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-slate-100">{score}</span>
        </div>
      </div>
      <span className={`text-[11px] font-bold ${color === '#EF4444' ? 'text-rose-400' : color === '#F59E0B' ? 'text-amber-400' : 'text-slate-400'}`}>
        {label} Priority
      </span>
    </div>
  );
}

export default function AiIntelligencePage() {
  const leads = useDataStore((s) => s.leads);
  const [selected, setSelected] = useState(leads[0]?.id || null);
  const [tab, setTab] = useState('all'); // 'all' | 'high' | 'medium' | 'low'

  const filtered = leads.filter((l) => {
    if (tab === 'high') return l.priorityScore >= 80;
    if (tab === 'medium') return l.priorityScore >= 55 && l.priorityScore < 80;
    if (tab === 'low') return l.priorityScore < 55;
    return true;
  }).sort((a, b) => b.priorityScore - a.priorityScore);

  const selectedLead = leads.find((l) => l.id === selected);
  const nextAction = selectedLead ? NEXT_ACTIONS[selectedLead.leadStatus] : null;
  const insights = selectedLead ? getInsights(selectedLead) : [];

  return (
    <div className="flex gap-6 h-full">
      {/* Left: Lead list */}
      <div className="flex flex-col gap-3 w-80 flex-shrink-0">
        {/* Header */}
        <div className="glass-card p-3 flex items-center gap-2">
          <Brain className="w-5 h-5 text-violet-400" />
          <span className="text-sm font-semibold text-slate-200">AI Lead Rankings</span>
          <span className="ml-auto text-[11px] text-slate-500">{filtered.length} leads</span>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-lg border border-slate-700/50">
          {['all','high','medium','low'].map((t) => (
            <button key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'flex-1 py-1.5 text-[11px] font-semibold capitalize rounded-md transition-all',
                tab === t ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              )}
            >{t}</button>
          ))}
        </div>

        {/* Lead cards */}
        <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-280px)]">
          {filtered.map((lead) => (
            <button
              key={lead.id}
              onClick={() => setSelected(lead.id)}
              className={clsx(
                'text-left p-3 rounded-xl border transition-all',
                selected === lead.id
                  ? 'bg-brand-600/10 border-brand-500/40 shadow-lg shadow-brand-600/10'
                  : 'bg-slate-800/40 border-slate-700/40 hover:border-slate-600'
              )}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0">
                  {lead.institutionName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate">{lead.institutionName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{lead.programInterest}</div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <div className={clsx(
                    'text-[11px] font-bold px-1.5 py-0.5 rounded-full',
                    lead.priorityScore >= 80 ? 'bg-rose-500/20 text-rose-400' :
                    lead.priorityScore >= 55 ? 'bg-amber-500/20 text-amber-400' :
                    'bg-slate-700/60 text-slate-400'
                  )}>
                    {lead.priorityScore}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: AI detail panel */}
      {selectedLead ? (
        <div className="flex-1 space-y-4">
          {/* Lead header */}
          <div className="glass-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-2xl font-bold text-brand-400">
                  {selectedLead.institutionName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-100">{selectedLead.institutionName}</h2>
                  <p className="text-sm text-slate-400">{selectedLead.location}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge status={selectedLead.leadStatus} />
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-slate-500">{selectedLead.institutionType}</span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-slate-500">{selectedLead.studentStrength?.toLocaleString()} students</span>
                  </div>
                </div>
              </div>
              <ScoreRing score={selectedLead.priorityScore} />
            </div>
          </div>

          {/* Score breakdown */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-slate-200">AI Score Breakdown</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Institution Size',  value: selectedLead.studentStrength >= 10000 ? 30 : selectedLead.studentStrength >= 5000 ? 22 : 14, max: 30 },
                { label: 'Institution Type',  value: selectedLead.institutionType === 'University' ? 20 : 16, max: 20 },
                { label: 'Lead Source Quality', value: selectedLead.leadSource === 'Referral' ? 15 : selectedLead.leadSource === 'LinkedIn' ? 11 : 8, max: 15 },
                { label: 'Program Interest',  value: selectedLead.programInterest?.includes('AI') ? 15 : 10, max: 15 },
                { label: 'Engagement Level',  value: ['Negotiation','Closed Won'].includes(selectedLead.leadStatus) ? 19 : ['Proposal Sent'].includes(selectedLead.leadStatus) ? 14 : 8, max: 20 },
              ].map(({ label, value, max }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-36 text-xs text-slate-400">{label}</div>
                  <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full pipeline-progress transition-all duration-700"
                      style={{ width: `${(value/max)*100}%` }}
                    />
                  </div>
                  <div className="text-xs font-semibold text-slate-300 w-12 text-right">{value}/{max}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Next Best Action */}
            {nextAction && (
              <div className="glass-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-4 h-4 text-violet-400" />
                  <h3 className="text-sm font-semibold text-slate-200">AI Next Best Action</h3>
                </div>
                <div className={clsx('flex items-center gap-3 p-4 rounded-xl border border-slate-700/50', nextAction.bg)}>
                  <nextAction.icon className={clsx('w-6 h-6', nextAction.color)} />
                  <div>
                    <div className={clsx('text-sm font-bold', nextAction.color)}>{nextAction.action}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Recommended for this stage</div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <button className="btn-primary w-full btn-sm">
                    <nextAction.icon className="w-4 h-4" />
                    Execute Action
                  </button>
                  <button className="btn-secondary w-full btn-sm">Schedule for Later</button>
                </div>
              </div>
            )}

            {/* AI Insights */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-slate-200">AI Insights</h3>
              </div>
              {insights.length > 0 ? (
                <div className="space-y-3">
                  {insights.map((insight, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-slate-700/30">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300">{insight}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No specific insights for this lead yet.</p>
              )}
            </div>
          </div>

          {/* Lead info quick view */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Lead Details</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                ['Contact', selectedLead.contactPerson],
                ['Email', selectedLead.email],
                ['Source', selectedLead.leadSource],
                ['Executive', selectedLead.assignedExecutive],
              ].map(([k, v]) => (
                <div key={k} className="bg-slate-700/30 rounded-lg p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">{k}</div>
                  <div className="font-medium text-slate-200 truncate">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
          Select a lead to view AI intelligence
        </div>
      )}
    </div>
  );
}
