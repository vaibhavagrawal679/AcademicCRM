import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDataStore, LEAD_STATUSES } from '@/store/dataStore';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { GripVertical, Users, TrendingUp } from 'lucide-react';

const STAGE_COLORS = {
  'New Lead':          { header: 'bg-slate-700/60 text-slate-300 border-slate-600/40', dot: 'bg-slate-400' },
  'Contacted':         { header: 'bg-blue-500/10 text-blue-300 border-blue-500/30',    dot: 'bg-blue-400' },
  'Meeting Scheduled': { header: 'bg-violet-500/10 text-violet-300 border-violet-500/30', dot: 'bg-violet-400' },
  'Proposal Sent':     { header: 'bg-amber-500/10 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' },
  'Negotiation':       { header: 'bg-orange-500/10 text-orange-300 border-orange-500/30', dot: 'bg-orange-400' },
  'Closed Won':        { header: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' },
  'Closed Lost':       { header: 'bg-rose-500/10 text-rose-300 border-rose-500/30',    dot: 'bg-rose-400' },
};

function KanbanCard({ lead, overlay }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: String(lead.id) });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={overlay ? undefined : style}
      className={clsx('kanban-card', overlay && 'rotate-2 shadow-2xl shadow-brand-600/20')}
      {...attributes}
    >
      <div className="flex items-start gap-2">
        <button {...listeners} className="mt-0.5 text-slate-600 hover:text-slate-400 cursor-grab flex-shrink-0">
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-slate-200 truncate">{lead.institutionName}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{lead.programInterest}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{lead.contactPerson}</div>

          <div className="flex items-center justify-between mt-2.5">
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-500" />
              <span className="text-[11px] text-slate-500">
                {(lead.studentStrength || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-12 h-1 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full pipeline-progress"
                  style={{ width: `${lead.priorityScore}%` }}
                />
              </div>
              <span className={`text-[11px] font-bold ${lead.priorityScore >= 80 ? 'text-rose-400' : lead.priorityScore >= 55 ? 'text-amber-400' : 'text-slate-500'}`}>
                {lead.priorityScore}
              </span>
            </div>
          </div>

          <div className="mt-2 text-[10px] text-slate-600 bg-slate-700/40 rounded px-2 py-1 truncate">
            {lead.assignedExecutive}
          </div>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({ status, leads }) {
  const cfg = STAGE_COLORS[status] || STAGE_COLORS['New Lead'];
  const total = leads.length;
  const totalStrength = leads.reduce((s, l) => s + (l.studentStrength || 0), 0);

  return (
    <div className="kanban-col">
      {/* Column header */}
      <div className={clsx('kanban-col-header border', cfg.header)}>
        <div className="flex items-center gap-2">
          <span className={clsx('w-2 h-2 rounded-full', cfg.dot)} />
          <span>{status}</span>
        </div>
        <span className="px-2 py-0.5 bg-black/20 rounded-full text-[10px] font-bold">{total}</span>
      </div>
      {/* Stats */}
      <div className="flex gap-2 text-[10px] text-slate-500 px-1">
        <span className="flex items-center gap-1">
          <Users className="w-2.5 h-2.5" />
          {totalStrength.toLocaleString()} students
        </span>
      </div>

      {/* Cards */}
      <SortableContext items={leads.map((l) => String(l.id))} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 min-h-[100px]">
          {leads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
          {leads.length === 0 && (
            <div className="flex items-center justify-center h-20 rounded-lg border-2 border-dashed border-slate-700/50 text-xs text-slate-600">
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export default function PipelinePage() {
  const leads    = useDataStore((s) => s.leads);
  const moveLead = useDataStore((s) => s.moveLead);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const activeLead = leads.find((l) => String(l.id) === activeId);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over) return;
    const leadId = parseInt(active.id);
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;

    // Determine target column by checking which status column the card was dropped over
    // over.id could be another card id or a column id
    const overLead = leads.find((l) => String(l.id) === over.id);
    const newStatus = overLead ? overLead.leadStatus : over.id;

    if (LEAD_STATUSES.includes(newStatus) && newStatus !== lead.leadStatus) {
      moveLead(leadId, newStatus);
      toast.success(`Moved to "${newStatus}"`);
    }
  };

  // Total stats
  const conversionRate = leads.length
    ? Math.round((leads.filter((l) => l.leadStatus === 'Closed Won').length / leads.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Pipeline stats */}
      <div className="flex gap-4 flex-wrap text-xs text-slate-400">
        <div className="glass-card px-4 py-2 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Conversion Rate:</span>
          <span className="font-bold text-emerald-400">{conversionRate}%</span>
        </div>
        <div className="glass-card px-4 py-2 flex items-center gap-2">
          <Users className="w-4 h-4 text-brand-400" />
          <span>Total Leads:</span>
          <span className="font-bold text-slate-200">{leads.length}</span>
        </div>
        <div className="glass-card px-4 py-2 text-slate-500 text-[11px]">
          💡 Drag & drop cards to move them between stages
        </div>
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={({ active }) => setActiveId(active.id)}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              leads={leads.filter((l) => l.leadStatus === status)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeLead ? <KanbanCard lead={activeLead} overlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
