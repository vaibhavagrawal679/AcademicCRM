import React, { useState } from 'react';
import { Mail, Sparkles, Copy, Edit3, Save, RefreshCw, CheckCircle, Loader2, ChevronDown } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const EMAIL_TYPES = [
  { id: 'intro',    label: 'Introduction Email',    icon: '👋', desc: 'First outreach to a new lead' },
  { id: 'followup', label: 'Follow-Up Email',       icon: '📧', desc: 'Context-aware follow-up message' },
  { id: 'meeting',  label: 'Meeting Invitation',    icon: '📅', desc: 'Professional meeting request' },
  { id: 'proposal', label: 'Proposal Introduction', icon: '📋', desc: 'Share proposal with context' },
];

const TEMPLATES = {
  intro: (lead) => `Subject: Transforming ${lead.institutionName}'s ${lead.programInterest} — Partnership Opportunity

Dear ${lead.contactPerson || 'Sir/Ma\'am'},

I hope this message finds you well. I am reaching out from AcademiaCRM on behalf of our training & consulting team, specializing in industry-grade programs tailored for academic institutions.

We have had the privilege of partnering with leading institutions across India to deliver impactful ${lead.programInterest} programs that have transformed student career outcomes.

Given ${lead.institutionName}'s excellent reputation and your student strength of ${lead.studentStrength?.toLocaleString() || 'thousands'}, I believe there is a tremendous opportunity for a mutually beneficial collaboration.

Our ${lead.programInterest} program is specifically designed to:
• Bridge the gap between academia and industry requirements
• Enhance student employability by 40-60%
• Provide hands-on, project-based learning experiences
• Align with the latest industry trends and technologies

I would love to schedule a brief 30-minute call to understand your current priorities and explore how we can best support ${lead.institutionName}'s objectives.

Would you be available for a call this week or next?

Warm regards,
${lead.assignedExecutive || 'Sales Executive'}
AcademiaCRM Training Solutions
📞 +91-XXXXXXXXXX | ✉️ contact@academiacrm.com`,

  followup: (lead) => `Subject: Following Up — ${lead.programInterest} Partnership for ${lead.institutionName}

Dear ${lead.contactPerson || 'Sir/Ma\'am'},

I hope you are doing well. I wanted to follow up on my previous communication regarding the ${lead.programInterest} program for ${lead.institutionName}.

Given your current stage in our discussion (${lead.leadStatus}), I wanted to check if you had a chance to review the information I shared, and whether you have any questions or need additional details.

Our program has recently delivered outstanding results:
• 95% student satisfaction rate
• Average placement improvement of 45%
• Delivered to 50+ institutions across India

I am confident that ${lead.institutionName}'s students would greatly benefit from this initiative.

Could we schedule a follow-up call this week to move forward?

Looking forward to your response.

Best regards,
${lead.assignedExecutive || 'Sales Executive'}
AcademiaCRM Training Solutions`,

  meeting: (lead) => `Subject: Meeting Request — ${lead.programInterest} Program Discussion | ${lead.institutionName}

Dear ${lead.contactPerson || 'Sir/Ma\'am'},

Thank you for your interest in our ${lead.programInterest} program.

I would like to formally request a meeting to present a tailored program proposal for ${lead.institutionName}. The meeting will cover:

📌 Agenda:
1. Overview of our ${lead.programInterest} curriculum
2. Success stories from similar institutions
3. Customization options for your ${lead.studentStrength?.toLocaleString() || ''} students
4. Pricing and implementation timeline
5. Q&A session

🗓️ Suggested Slots:
• [Date 1] — 10:00 AM to 11:00 AM
• [Date 2] — 3:00 PM to 4:00 PM
• [Date 3] — Your preferred time

📍 Mode: Online (Google Meet/Zoom) or On-Campus Visit (as preferred)

Please let me know your availability, and I will send a calendar invite promptly.

Warm regards,
${lead.assignedExecutive || 'Sales Executive'}
AcademiaCRM Training Solutions`,

  proposal: (lead) => `Subject: Formal Proposal — ${lead.programInterest} Program | ${lead.institutionName}

Dear ${lead.contactPerson || 'Sir/Ma\'am'},

It was a pleasure connecting with you recently. As discussed, please find attached our formal proposal for the ${lead.programInterest} program tailored specifically for ${lead.institutionName}.

Proposal Highlights:
━━━━━━━━━━━━━━━━━━━━
🎯 Program: ${lead.programInterest}
🏛️ Institution: ${lead.institutionName}
👥 Target Batch: ${lead.studentStrength?.toLocaleString() || 'To be finalized'} students
📅 Duration: To be confirmed
💰 Investment: As per the attached document

What's Included:
✅ Industry-certified curriculum
✅ Expert trainers with 10+ years of experience
✅ Hands-on project mentorship
✅ Placement support & mock interviews
✅ Dedicated program manager

This proposal is valid for 30 days from the date of this communication.

We are excited about the possibility of partnering with ${lead.institutionName} and are committed to delivering exceptional value.

Please review the attached document and feel free to reach out for any clarifications. We look forward to your positive response.

With regards,
${lead.assignedExecutive || 'Sales Executive'}
AcademiaCRM Training Solutions`,
};

export default function OutreachPage() {
  const leads = useDataStore((s) => s.leads);
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id || null);
  const [emailType, setEmailType] = useState('intro');
  const [emailContent, setEmailContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedLead = leads.find((l) => l.id === selectedLeadId);

  const generateEmail = async () => {
    if (!selectedLead) { toast.error('Please select a lead'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200)); // Simulate AI generation
    const template = TEMPLATES[emailType]?.(selectedLead) || '';
    setEmailContent(template);
    setIsEditing(false);
    setLoading(false);
    toast.success('Email generated by AI ✨');
  };

  const copyEmail = async () => {
    if (!emailContent) { toast.error('Generate email first'); return; }
    await navigator.clipboard.writeText(emailContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left panel: config */}
      <div className="space-y-4">
        {/* Lead selection */}
        <div className="glass-card p-4">
          <label className="form-label">Select Lead</label>
          <select
            value={selectedLeadId || ''}
            onChange={(e) => setSelectedLeadId(parseInt(e.target.value))}
            className="form-select"
          >
            {leads.map((l) => (
              <option key={l.id} value={l.id}>{l.institutionName}</option>
            ))}
          </select>
          {selectedLead && (
            <div className="mt-3 p-3 bg-slate-700/30 rounded-lg space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Contact:</span>
                <span className="text-slate-200 font-medium">{selectedLead.contactPerson}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Program:</span>
                <span className="text-slate-200 font-medium truncate max-w-[160px]">{selectedLead.programInterest}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Status:</span>
                <span className="text-slate-200 font-medium">{selectedLead.leadStatus}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Students:</span>
                <span className="text-slate-200 font-medium">{selectedLead.studentStrength?.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>

        {/* Email type */}
        <div className="glass-card p-4">
          <label className="form-label">Email Type</label>
          <div className="space-y-2 mt-1">
            {EMAIL_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setEmailType(t.id)}
                className={clsx(
                  'w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3',
                  emailType === t.id
                    ? 'bg-brand-600/10 border-brand-500/40 shadow'
                    : 'bg-slate-700/20 border-slate-700/40 hover:border-slate-600'
                )}
              >
                <span className="text-xl">{t.icon}</span>
                <div>
                  <div className="text-xs font-semibold text-slate-200">{t.label}</div>
                  <div className="text-[11px] text-slate-500">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Generate */}
        <button
          onClick={generateEmail}
          disabled={loading || !selectedLead}
          className="btn-primary w-full py-3"
        >
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
            : <><Sparkles className="w-4 h-4" /> Generate with AI</>
          }
        </button>
      </div>

      {/* Right panel: email output */}
      <div className="lg:col-span-2 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-brand-400" />
            <h3 className="text-sm font-semibold text-slate-200">Generated Email</h3>
            {emailContent && (
              <span className="flex items-center gap-1 text-[10px] text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
                <Sparkles className="w-2.5 h-2.5" /> AI Generated
              </span>
            )}
          </div>
          {emailContent && (
            <div className="flex items-center gap-2">
              <button onClick={() => setIsEditing(!isEditing)} className="btn-secondary btn-sm">
                <Edit3 className="w-3.5 h-3.5" />
                {isEditing ? 'Preview' : 'Edit'}
              </button>
              <button onClick={copyEmail} className="btn-secondary btn-sm">
                {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={generateEmail} className="btn-ghost btn-sm" title="Regenerate">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="glass-card min-h-[500px] flex flex-col">
          {!emailContent && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-violet-400" />
              </div>
              <h3 className="text-slate-300 font-semibold mb-2">AI Email Generator</h3>
              <p className="text-slate-500 text-sm max-w-xs">
                Select a lead, choose an email type, and click "Generate with AI" to create a personalized outreach email.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
              <div>
                <div className="text-sm font-semibold text-slate-300">Generating personalized email...</div>
                <div className="text-xs text-slate-500 mt-0.5">Analyzing lead data and crafting content</div>
              </div>
            </div>
          )}

          {emailContent && !loading && (
            <div className="flex-1 flex flex-col">
              {isEditing ? (
                <textarea
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  className="flex-1 bg-transparent text-slate-300 text-sm font-mono p-5 resize-none focus:outline-none"
                  style={{ minHeight: '480px' }}
                />
              ) : (
                <pre className="flex-1 text-slate-300 text-sm whitespace-pre-wrap font-sans p-5 leading-relaxed">
                  {emailContent}
                </pre>
              )}
            </div>
          )}
        </div>

        {emailContent && (
          <div className="glass-card p-4">
            <h4 className="text-xs font-semibold text-slate-400 mb-3">Quick Actions</h4>
            <div className="flex gap-2 flex-wrap">
              <button className="btn-primary btn-sm">📧 Send via Email Client</button>
              <button onClick={copyEmail} className="btn-secondary btn-sm">
                <Copy className="w-3.5 h-3.5" /> Copy to Clipboard
              </button>
              <button className="btn-secondary btn-sm">💾 Save as Template</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
