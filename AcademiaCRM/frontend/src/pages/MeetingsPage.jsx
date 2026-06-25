import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Video, Phone, MapPin, ExternalLink, Calendar } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const MODES = ['Online', 'Offline', 'Phone Call'];
const EMPTY_FORM = {
  title: '', institutionName: '', date: '', time: '', mode: 'Online',
  link: '', attendees: '', notes: '', outcome: '', status: 'Upcoming',
};

const ModeIcon = ({ mode }) => {
  if (mode === 'Online') return <Video className="w-3.5 h-3.5 text-brand-400" />;
  if (mode === 'Phone Call') return <Phone className="w-3.5 h-3.5 text-emerald-400" />;
  return <MapPin className="w-3.5 h-3.5 text-amber-400" />;
};

export default function MeetingsPage() {
  const meetings      = useDataStore((s) => s.meetings);
  const addMeeting    = useDataStore((s) => s.addMeeting);
  const updateMeeting = useDataStore((s) => s.updateMeeting);
  const deleteMeeting = useDataStore((s) => s.deleteMeeting);

  const [tab, setTab]         = useState('Upcoming');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [viewMeeting, setViewMeeting] = useState(null);

  const filtered = meetings.filter((m) => {
    if (tab === 'all') return true;
    return m.status === tab;
  });

  const openAdd = () => { setEditId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (m) => { setEditId(m.id); setForm({ ...m }); setModalOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) { updateMeeting(editId, form); toast.success('Meeting updated'); }
    else { addMeeting(form); toast.success('Meeting scheduled! 📅'); }
    setModalOpen(false);
  };

  const handleCancel = (id) => {
    updateMeeting(id, { status: 'Cancelled' });
    toast.success('Meeting cancelled');
  };

  return (
    <div className="space-y-4">
      {/* Tabs + actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-xl border border-slate-700/50">
          {['Upcoming', 'Completed', 'Cancelled', 'all'].map((t) => (
            <button key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize',
                tab === t ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              )}
            >{t === 'all' ? 'All' : t} ({meetings.filter((m) => t === 'all' || m.status === t).length})</button>
          ))}
        </div>
        <button onClick={openAdd} className="btn-primary btn-sm">
          <Plus className="w-4 h-4" /> Schedule Meeting
        </button>
      </div>

      {/* Meeting cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <div
            key={m.id}
            className={clsx(
              'glass-card p-4 space-y-3 cursor-pointer hover:-translate-y-0.5 transition-all',
              m.status === 'Upcoming' && 'ring-1 ring-brand-500/20'
            )}
            onClick={() => setViewMeeting(m)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-brand-600/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <ModeIcon mode={m.mode} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-200 leading-tight">{m.title}</div>
                  <div className="text-[11px] text-slate-500">{m.institutionName}</div>
                </div>
              </div>
              <Badge status={m.status} dot={false} />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                <div className="text-slate-500">Date</div>
                <div className="font-semibold text-slate-200 mt-0.5">{m.date}</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                <div className="text-slate-500">Time</div>
                <div className="font-semibold text-slate-200 mt-0.5">{m.time}</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-2 text-center">
                <div className="text-slate-500">Mode</div>
                <div className="font-semibold text-slate-200 mt-0.5">{m.mode}</div>
              </div>
            </div>

            {m.attendees && (
              <div className="text-[11px] text-slate-400 truncate">👥 {m.attendees}</div>
            )}

            {m.outcome && (
              <div className="text-[11px] text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-1.5">
                ✅ {m.outcome}
              </div>
            )}

            <div className="flex gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
              {m.link && (
                <a href={m.link} target="_blank" rel="noreferrer" className="btn-secondary btn-sm flex-1 text-center">
                  <ExternalLink className="w-3 h-3" /> Join
                </a>
              )}
              <button onClick={() => openEdit(m)} className="btn-ghost btn-sm">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {m.status === 'Upcoming' && (
                <button onClick={() => handleCancel(m.id)} className="btn-ghost btn-sm text-rose-400">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 glass-card text-center py-12 text-slate-500 text-sm">
            No meetings found.
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Meeting' : 'Schedule Meeting'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button form="meeting-form" type="submit" className="btn-primary">{editId ? 'Update' : 'Schedule'}</button>
          </>
        }
      >
        <form id="meeting-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Meeting Title *</label>
            <input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})}
              className="form-input" required placeholder="e.g. AI Training Program Discussion" />
          </div>
          <div>
            <label className="form-label">Institution Name *</label>
            <input value={form.institutionName} onChange={(e) => setForm({...form, institutionName: e.target.value})}
              className="form-input" required placeholder="Institution name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})}
                className="form-input" required />
            </div>
            <div>
              <label className="form-label">Time *</label>
              <input type="time" value={form.time} onChange={(e) => setForm({...form, time: e.target.value})}
                className="form-input" required />
            </div>
          </div>
          <div>
            <label className="form-label">Meeting Mode</label>
            <select value={form.mode} onChange={(e) => setForm({...form, mode: e.target.value})} className="form-select">
              {MODES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          {form.mode === 'Online' && (
            <div>
              <label className="form-label">Meeting Link</label>
              <input type="url" value={form.link} onChange={(e) => setForm({...form, link: e.target.value})}
                className="form-input" placeholder="https://meet.google.com/..." />
            </div>
          )}
          <div>
            <label className="form-label">Attendees</label>
            <input value={form.attendees} onChange={(e) => setForm({...form, attendees: e.target.value})}
              className="form-input" placeholder="Names separated by commas" />
          </div>
          <div>
            <label className="form-label">Notes / Agenda</label>
            <textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})}
              className="form-input" rows={3} placeholder="Meeting agenda or notes..." />
          </div>
          <div>
            <label className="form-label">Outcome (post-meeting)</label>
            <input value={form.outcome} onChange={(e) => setForm({...form, outcome: e.target.value})}
              className="form-input" placeholder="Meeting result or next steps..." />
          </div>
        </form>
      </Modal>

      {/* View modal */}
      {viewMeeting && (
        <Modal open={!!viewMeeting} onClose={() => setViewMeeting(null)} title="Meeting Details" size="md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100">{viewMeeting.title}</h3>
              <Badge status={viewMeeting.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Institution', viewMeeting.institutionName],
                ['Mode', viewMeeting.mode],
                ['Date', viewMeeting.date],
                ['Time', viewMeeting.time],
                ['Attendees', viewMeeting.attendees],
                ['Meeting Link', viewMeeting.link],
              ].filter(([,v]) => v).map(([k, v]) => (
                <div key={k} className="bg-slate-700/30 rounded-lg p-3">
                  <div className="text-[10px] text-slate-500 uppercase">{k}</div>
                  <div className="text-sm text-slate-200 mt-0.5 break-all">{v}</div>
                </div>
              ))}
            </div>
            {viewMeeting.notes && (
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-[10px] text-slate-500 uppercase mb-1">Notes / Agenda</div>
                <p className="text-sm text-slate-300">{viewMeeting.notes}</p>
              </div>
            )}
            {viewMeeting.outcome && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
                <div className="text-[10px] text-emerald-500 uppercase mb-1">Outcome</div>
                <p className="text-sm text-emerald-300">{viewMeeting.outcome}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
