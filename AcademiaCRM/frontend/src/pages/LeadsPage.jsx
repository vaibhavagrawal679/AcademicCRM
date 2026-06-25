import React, { useState, useMemo } from 'react';
import {
  Plus, Search, Filter, Download, Upload, Edit2, Trash2,
  ChevronDown, Eye, X, SortAsc,
} from 'lucide-react';
import { useDataStore, LEAD_STATUSES, INSTITUTION_TYPES, PROGRAM_INTERESTS, LEAD_SOURCES, EXECUTIVES } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  institutionName: '', location: '', institutionType: 'Engineering College',
  studentStrength: '', website: '', contactPerson: '', designation: '',
  email: '', phoneNumber: '', programInterest: 'AI & Machine Learning Training',
  leadSource: 'LinkedIn', leadStatus: 'New Lead', assignedExecutive: 'Rahul Sharma', notes: '',
};

export default function LeadsPage() {
  const leads       = useDataStore((s) => s.leads);
  const addLead     = useDataStore((s) => s.addLead);
  const updateLead  = useDataStore((s) => s.updateLead);
  const deleteLead  = useDataStore((s) => s.deleteLead);

  const [search, setSearch]         = useState('');
  const [filterStatus, setFilterStatus]   = useState('');
  const [filterType, setFilterType]       = useState('');
  const [filterExec, setFilterExec]       = useState('');
  const [showFilters, setShowFilters]     = useState(false);
  const [modalOpen, setModalOpen]   = useState(false);
  const [viewModal, setViewModal]   = useState(null);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [sortCol, setSortCol]       = useState('createdDate');
  const [sortDir, setSortDir]       = useState('desc');

  // Filtered + sorted leads
  const filtered = useMemo(() => {
    let arr = [...leads];
    if (search) {
      const q = search.toLowerCase();
      arr = arr.filter((l) =>
        l.institutionName.toLowerCase().includes(q) ||
        l.contactPerson?.toLowerCase().includes(q) ||
        l.location?.toLowerCase().includes(q) ||
        l.programInterest?.toLowerCase().includes(q)
      );
    }
    if (filterStatus) arr = arr.filter((l) => l.leadStatus === filterStatus);
    if (filterType)   arr = arr.filter((l) => l.institutionType === filterType);
    if (filterExec)   arr = arr.filter((l) => l.assignedExecutive === filterExec);

    arr.sort((a, b) => {
      let va = a[sortCol], vb = b[sortCol];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [leads, search, filterStatus, filterType, filterExec, sortCol, sortDir]);

  const openAdd = () => { setEditId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (lead) => { setEditId(lead.id); setForm({ ...lead }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditId(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) {
      updateLead(editId, form);
      toast.success('Lead updated successfully');
    } else {
      addLead(form);
      toast.success('Lead added and follow-up scheduled!');
    }
    closeModal();
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete lead for "${name}"?`)) {
      deleteLead(id);
      toast.success('Lead deleted');
    }
  };

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortCol(col); setSortDir('asc'); }
  };

  const exportCSV = () => {
    const header = 'ID,Institution,Location,Type,Student Strength,Contact,Email,Program,Status,Executive,Score';
    const rows = leads.map((l) =>
      `${l.id},"${l.institutionName}","${l.location}","${l.institutionType}",${l.studentStrength},"${l.contactPerson}","${l.email}","${l.programInterest}","${l.leadStatus}","${l.assignedExecutive}",${l.priorityScore}`
    );
    const blob = new Blob([header + '\n' + rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'leads.csv'; a.click();
    toast.success('Leads exported to CSV');
  };

  const getPriorityColor = (score) => {
    if (score >= 80) return 'text-rose-400';
    if (score >= 55) return 'text-amber-400';
    return 'text-slate-400';
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search institutions, contacts..."
              className="form-input pl-9"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary btn-sm flex items-center gap-1.5 ${showFilters ? 'border-brand-500 text-brand-300' : ''}`}
          >
            <Filter className="w-3.5 h-3.5" /> Filters
            {(filterStatus || filterType || filterExec) && (
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="btn-secondary btn-sm">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button onClick={openAdd} className="btn-primary btn-sm" id="add-lead-btn">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      {/* Filter bar */}
      {showFilters && (
        <div className="glass-card p-4 flex flex-wrap gap-3 animate-fade-in">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="form-select w-44">
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="form-select w-48">
            <option value="">All Types</option>
            {INSTITUTION_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={filterExec} onChange={(e) => setFilterExec(e.target.value)} className="form-select w-44">
            <option value="">All Executives</option>
            {EXECUTIVES.map((e) => <option key={e}>{e}</option>)}
          </select>
          <button onClick={() => { setFilterStatus(''); setFilterType(''); setFilterExec(''); }} className="btn-ghost btn-sm">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
          <div className="ml-auto text-xs text-slate-500 flex items-center">{filtered.length} results</div>
        </div>
      )}

      {/* Stats strip */}
      <div className="flex gap-4 flex-wrap text-xs text-slate-400">
        {LEAD_STATUSES.slice(0,6).map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <Badge status={s} dot className="text-[10px] py-0" />
            <span className="font-bold text-slate-200">{leads.filter((l) => l.leadStatus === s).length}</span>
          </span>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {[
                  { col: 'institutionName', label: 'Institution' },
                  { col: 'institutionType', label: 'Type' },
                  { col: 'contactPerson',   label: 'Contact' },
                  { col: 'programInterest', label: 'Program' },
                  { col: 'leadStatus',      label: 'Status' },
                  { col: 'assignedExecutive', label: 'Executive' },
                  { col: 'priorityScore',   label: 'AI Score' },
                  { col: null,              label: 'Actions' },
                ].map(({ col, label }) => (
                  <th key={label}>
                    {col ? (
                      <button onClick={() => handleSort(col)} className="flex items-center gap-1 hover:text-slate-200">
                        {label} <SortAsc className="w-3 h-3 opacity-50" />
                      </button>
                    ) : label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0">
                        {lead.institutionName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-200 text-xs">{lead.institutionName}</div>
                        <div className="text-[11px] text-slate-500">{lead.location}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="text-xs text-slate-400">{lead.institutionType}</span></td>
                  <td>
                    <div className="text-xs text-slate-300">{lead.contactPerson}</div>
                    <div className="text-[11px] text-slate-500">{lead.designation}</div>
                  </td>
                  <td><span className="text-xs text-slate-400 max-w-[140px] truncate block">{lead.programInterest}</span></td>
                  <td><Badge status={lead.leadStatus} /></td>
                  <td><span className="text-xs text-slate-400">{lead.assignedExecutive}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full pipeline-progress transition-all duration-500"
                          style={{ width: `${lead.priorityScore}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold ${getPriorityColor(lead.priorityScore)}`}>
                        {lead.priorityScore}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewModal(lead)} className="btn-icon btn-ghost text-slate-400" title="View">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => openEdit(lead)} className="btn-icon btn-ghost text-slate-400" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(lead.id, lead.institutionName)} className="btn-icon btn-ghost text-rose-400" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-sm">
              No leads found. {search || filterStatus || filterType ? 'Try adjusting your filters.' : ''}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editId ? 'Edit Lead' : 'Add New Lead'}
        size="lg"
        footer={
          <>
            <button onClick={closeModal} className="btn-secondary">Cancel</button>
            <button form="lead-form" type="submit" className="btn-primary">
              {editId ? 'Update Lead' : 'Add Lead'}
            </button>
          </>
        }
      >
        <form id="lead-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="form-label">Institution Name *</label>
            <input value={form.institutionName} onChange={(e) => setForm({...form, institutionName: e.target.value})}
              className="form-input" required placeholder="e.g. IIT Bombay" />
          </div>
          <div>
            <label className="form-label">Location *</label>
            <input value={form.location} onChange={(e) => setForm({...form, location: e.target.value})}
              className="form-input" required placeholder="City, State, Country" />
          </div>
          <div>
            <label className="form-label">Institution Type</label>
            <select value={form.institutionType} onChange={(e) => setForm({...form, institutionType: e.target.value})} className="form-select">
              {INSTITUTION_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Student Strength</label>
            <input type="number" value={form.studentStrength} onChange={(e) => setForm({...form, studentStrength: e.target.value})}
              className="form-input" placeholder="e.g. 5000" />
          </div>
          <div>
            <label className="form-label">Website</label>
            <input type="url" value={form.website} onChange={(e) => setForm({...form, website: e.target.value})}
              className="form-input" placeholder="https://..." />
          </div>
          <div>
            <label className="form-label">Contact Person *</label>
            <input value={form.contactPerson} onChange={(e) => setForm({...form, contactPerson: e.target.value})}
              className="form-input" required placeholder="Dr. John Smith" />
          </div>
          <div>
            <label className="form-label">Designation</label>
            <input value={form.designation} onChange={(e) => setForm({...form, designation: e.target.value})}
              className="form-input" placeholder="Principal, HOD, TPO..." />
          </div>
          <div>
            <label className="form-label">Email *</label>
            <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
              className="form-input" required placeholder="contact@institution.edu" />
          </div>
          <div>
            <label className="form-label">Phone</label>
            <input value={form.phoneNumber} onChange={(e) => setForm({...form, phoneNumber: e.target.value})}
              className="form-input" placeholder="+91-XXXXXXXXXX" />
          </div>
          <div>
            <label className="form-label">Program Interest</label>
            <select value={form.programInterest} onChange={(e) => setForm({...form, programInterest: e.target.value})} className="form-select">
              {PROGRAM_INTERESTS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Lead Source</label>
            <select value={form.leadSource} onChange={(e) => setForm({...form, leadSource: e.target.value})} className="form-select">
              {LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Lead Status</label>
            <select value={form.leadStatus} onChange={(e) => setForm({...form, leadStatus: e.target.value})} className="form-select">
              {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Assigned Executive</label>
            <select value={form.assignedExecutive} onChange={(e) => setForm({...form, assignedExecutive: e.target.value})} className="form-select">
              {EXECUTIVES.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="form-label">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})}
              className="form-input" rows={3} placeholder="Additional notes about this lead..." />
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewModal && (
        <Modal open={!!viewModal} onClose={() => setViewModal(null)} title="Lead Details" size="lg">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-brand-600/20 border border-brand-500/20 flex items-center justify-center text-xl font-bold text-brand-400">
                {viewModal.institutionName.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{viewModal.institutionName}</h3>
                <p className="text-sm text-slate-400">{viewModal.location}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge status={viewModal.leadStatus} />
                  <span className="text-xs text-slate-500">• {viewModal.institutionType}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Contact Person', viewModal.contactPerson],
                ['Designation', viewModal.designation],
                ['Email', viewModal.email],
                ['Phone', viewModal.phoneNumber],
                ['Program Interest', viewModal.programInterest],
                ['Lead Source', viewModal.leadSource],
                ['Student Strength', viewModal.studentStrength?.toLocaleString()],
                ['Assigned To', viewModal.assignedExecutive],
                ['AI Priority Score', `${viewModal.priorityScore}/100`],
                ['Website', viewModal.website],
              ].map(([k, v]) => v ? (
                <div key={k} className="bg-slate-700/30 rounded-lg p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">{k}</div>
                  <div className="text-sm font-medium text-slate-200">{v}</div>
                </div>
              ) : null)}
            </div>
            {viewModal.notes && (
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Notes</div>
                <p className="text-sm text-slate-300">{viewModal.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
