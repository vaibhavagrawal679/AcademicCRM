import React, { useState } from 'react';
import { Plus, Edit2, Trash2, FileText, CheckCircle, Clock, XCircle, Download } from 'lucide-react';
import { useDataStore } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const PROGRAMS = ['AI & Machine Learning Training','Data Science','Java Development','Placement Preparation','Full Stack Development','Cloud Computing','Cyber Security','Hackathons','Faculty Development Programs','Internships','Industry Workshops','Custom Programs'];
const PROP_STATUSES = ['Draft','Sent','Under Review','Accepted','Rejected'];
const EMPTY_FORM = { institution: '', program: 'AI & Machine Learning Training', pricing: '', proposalDate: '', expiryDate: '', status: 'Draft', notes: '' };

export default function ProposalsPage() {
  const proposals      = useDataStore((s) => s.proposals);
  const addProposal    = useDataStore((s) => s.addProposal);
  const updateProposal = useDataStore((s) => s.updateProposal);
  const deleteProposal = useDataStore((s) => s.deleteProposal);

  const [filter, setFilter]   = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);

  const filtered = proposals.filter((p) => filter === 'all' || p.status === filter);

  const openAdd = () => { setEditId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (p) => { setEditId(p.id); setForm({ ...p }); setModalOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) { updateProposal(editId, form); toast.success('Proposal updated'); }
    else { addProposal(form); toast.success('Proposal created!'); }
    setModalOpen(false);
  };

  const totalRevenue = proposals.filter((p) => p.status === 'Accepted').reduce((sum, p) => sum + (p.pricing || 0), 0);
  const pipeline = proposals.filter((p) => ['Sent','Under Review'].includes(p.status)).reduce((sum, p) => sum + (p.pricing || 0), 0);

  const getStatusIcon = (status) => {
    if (status === 'Accepted') return <CheckCircle className="w-4 h-4 text-emerald-400" />;
    if (status === 'Rejected') return <XCircle className="w-4 h-4 text-rose-400" />;
    if (status === 'Under Review') return <Clock className="w-4 h-4 text-amber-400" />;
    return <FileText className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Proposals', value: proposals.length, color: 'text-slate-200' },
          { label: 'Revenue Won', value: `₹${(totalRevenue/100000).toFixed(1)}L`, color: 'text-emerald-400' },
          { label: 'Pipeline Value', value: `₹${(pipeline/100000).toFixed(1)}L`, color: 'text-amber-400' },
          { label: 'Win Rate', value: `${proposals.length ? Math.round((proposals.filter((p) => p.status === 'Accepted').length / proposals.length) * 100) : 0}%`, color: 'text-brand-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <div className={clsx('text-2xl font-bold', color)}>{value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-xl border border-slate-700/50 flex-wrap">
          {['all', ...PROP_STATUSES].map((s) => (
            <button key={s}
              onClick={() => setFilter(s)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize',
                filter === s ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              )}
            >{s === 'all' ? 'All' : s} ({(s === 'all' ? proposals : proposals.filter((p) => p.status === s)).length})</button>
          ))}
        </div>
        <button onClick={openAdd} className="btn-primary btn-sm">
          <Plus className="w-4 h-4" /> New Proposal
        </button>
      </div>

      {/* Proposals table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Proposal No.</th>
                <th>Institution</th>
                <th>Program</th>
                <th>Value</th>
                <th>Date</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(p.status)}
                      <span className="text-xs font-mono text-brand-300">{p.proposalNumber}</span>
                    </div>
                  </td>
                  <td className="font-medium text-slate-200 text-xs">{p.institution}</td>
                  <td className="text-xs text-slate-400 max-w-[160px] truncate">{p.program}</td>
                  <td className="text-xs font-bold text-slate-200">₹{p.pricing?.toLocaleString()}</td>
                  <td className="text-xs text-slate-400">{p.proposalDate}</td>
                  <td className="text-xs text-slate-400">{p.expiryDate}</td>
                  <td><Badge status={p.status} /></td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(p)} className="btn-icon btn-ghost" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => { deleteProposal(p.id); toast.success('Deleted'); }}
                        className="btn-icon btn-ghost text-rose-400" title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-sm">No proposals found.</div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Proposal' : 'New Proposal'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button form="prop-form" type="submit" className="btn-primary">{editId ? 'Update' : 'Create'}</button>
          </>
        }
      >
        <form id="prop-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Institution *</label>
            <input value={form.institution} onChange={(e) => setForm({...form, institution: e.target.value})}
              className="form-input" required placeholder="Institution name" />
          </div>
          <div>
            <label className="form-label">Program *</label>
            <select value={form.program} onChange={(e) => setForm({...form, program: e.target.value})} className="form-select">
              {PROGRAMS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Pricing (₹) *</label>
            <input type="number" value={form.pricing} onChange={(e) => setForm({...form, pricing: parseInt(e.target.value)})}
              className="form-input" required placeholder="500000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Proposal Date</label>
              <input type="date" value={form.proposalDate} onChange={(e) => setForm({...form, proposalDate: e.target.value})}
                className="form-input" />
            </div>
            <div>
              <label className="form-label">Expiry Date</label>
              <input type="date" value={form.expiryDate} onChange={(e) => setForm({...form, expiryDate: e.target.value})}
                className="form-input" />
            </div>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="form-select">
              {PROP_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})}
              className="form-input" rows={3} placeholder="Program details, terms..." />
          </div>
        </form>
      </Modal>
    </div>
  );
}
