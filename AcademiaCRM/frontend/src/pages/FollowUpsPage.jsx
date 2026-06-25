import React, { useState } from 'react';
import { Plus, CheckCircle, Clock, XCircle, RefreshCw, Trash2, Edit2, Filter } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const FOLLOW_UP_TYPES = ['Call', 'Email', 'Meeting', 'LinkedIn', 'WhatsApp', 'Site Visit'];
const EMPTY_FORM = {
  institutionName: '', type: 'Email', dueDate: '', dueTime: '10:00',
  assignedTo: '', notes: '', status: 'Pending', priority: 'Medium',
};

export default function FollowUpsPage() {
  const followUps    = useDataStore((s) => s.followUps);
  const addFollowUp  = useDataStore((s) => s.addFollowUp);
  const updateFollowUp = useDataStore((s) => s.updateFollowUp);
  const deleteFollowUp = useDataStore((s) => s.deleteFollowUp);

  const [filter, setFilter]     = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);

  const filtered = followUps.filter((f) => {
    if (filter === 'all') return true;
    return f.status.toLowerCase() === filter.toLowerCase();
  });

  const counts = {
    all:       followUps.length,
    Pending:   followUps.filter((f) => f.status === 'Pending').length,
    Completed: followUps.filter((f) => f.status === 'Completed').length,
    Missed:    followUps.filter((f) => f.status === 'Missed').length,
    Rescheduled: followUps.filter((f) => f.status === 'Rescheduled').length,
  };

  const openAdd = () => { setEditId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (fu) => { setEditId(fu.id); setForm({ ...fu }); setModalOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) { updateFollowUp(editId, form); toast.success('Follow-up updated'); }
    else { addFollowUp(form); toast.success('Follow-up added'); }
    setModalOpen(false);
  };

  const markDone = (id) => {
    updateFollowUp(id, { status: 'Completed' });
    toast.success('Marked as completed ✅');
  };

  const getTypeIcon = (type) => {
    const icons = { Call: '📞', Email: '📧', Meeting: '🤝', LinkedIn: '💼', WhatsApp: '💬', 'Site Visit': '🏫' };
    return icons[type] || '📌';
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-xl border border-slate-700/50">
          {[['all', 'All', counts.all], ['Pending', 'Pending', counts.Pending], ['Completed', 'Done', counts.Completed], ['Missed', 'Missed', counts.Missed], ['Rescheduled', 'Rescheduled', counts.Rescheduled]].map(([val, label, count]) => (
            <button key={val}
              onClick={() => setFilter(val)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5',
                filter === val ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {label} <span className="text-[10px] opacity-70">({count})</span>
            </button>
          ))}
        </div>
        <button onClick={openAdd} className="btn-primary btn-sm">
          <Plus className="w-4 h-4" /> Add Follow-Up
        </button>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((fu) => (
          <div key={fu.id} className="glass-card p-4 space-y-3 hover:-translate-y-0.5 transition-transform">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getTypeIcon(fu.type)}</span>
                <div>
                  <div className="text-xs font-bold text-slate-200">{fu.institutionName}</div>
                  <div className="text-[11px] text-slate-500">{fu.type} · {fu.assignedTo}</div>
                </div>
              </div>
              <Badge status={fu.status} dot={false} />
            </div>

            {/* Due date */}
            <div className={clsx(
              'flex items-center gap-2 text-[11px] px-3 py-1.5 rounded-lg',
              fu.status === 'Missed' ? 'bg-rose-500/10 text-rose-400' :
              fu.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' :
              'bg-amber-500/10 text-amber-300'
            )}>
              <Clock className="w-3 h-3" />
              Due: {fu.dueDate} at {fu.dueTime}
            </div>

            {/* Notes */}
            {fu.notes && (
              <p className="text-[11px] text-slate-400 line-clamp-2">{fu.notes}</p>
            )}

            {/* Priority */}
            <div className="flex items-center justify-between">
              <Badge status={fu.priority} className="text-[10px]" />
              <div className="flex items-center gap-1">
                {fu.status === 'Pending' && (
                  <button onClick={() => markDone(fu.id)} className="btn-ghost btn-sm text-emerald-400" title="Mark Complete">
                    <CheckCircle className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => openEdit(fu)} className="btn-ghost btn-sm" title="Edit">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => { deleteFollowUp(fu.id); toast.success('Deleted'); }} className="btn-ghost btn-sm text-rose-400" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 text-center py-12 text-slate-500 text-sm glass-card">
            No follow-ups found for this filter.
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Follow-Up' : 'Add Follow-Up'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button form="fu-form" type="submit" className="btn-primary">{editId ? 'Update' : 'Add'}</button>
          </>
        }
      >
        <form id="fu-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Institution Name *</label>
            <input value={form.institutionName} onChange={(e) => setForm({...form, institutionName: e.target.value})}
              className="form-input" required placeholder="e.g. IIT Bombay" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Type</label>
              <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} className="form-select">
                {FOLLOW_UP_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})} className="form-select">
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div>
              <label className="form-label">Due Date *</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({...form, dueDate: e.target.value})}
                className="form-input" required />
            </div>
            <div>
              <label className="form-label">Due Time</label>
              <input type="time" value={form.dueTime} onChange={(e) => setForm({...form, dueTime: e.target.value})}
                className="form-input" />
            </div>
          </div>
          <div>
            <label className="form-label">Assigned To</label>
            <input value={form.assignedTo} onChange={(e) => setForm({...form, assignedTo: e.target.value})}
              className="form-input" placeholder="Executive name" />
          </div>
          <div>
            <label className="form-label">Status</label>
            <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="form-select">
              <option>Pending</option><option>Completed</option><option>Missed</option><option>Rescheduled</option>
            </select>
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})}
              className="form-input" rows={3} placeholder="What needs to be done..." />
          </div>
        </form>
      </Modal>
    </div>
  );
}
