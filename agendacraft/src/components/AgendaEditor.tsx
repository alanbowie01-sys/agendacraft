import React from "react";
import { Plus, Trash2, Clock, AlertTriangle, CheckCircle, Save, FileText, Compass } from "lucide-react";
import { MeetingAgenda, AgendaItem } from "../types";

interface AgendaEditorProps {
  agenda: MeetingAgenda;
  onUpdateAgenda: (updated: Partial<MeetingAgenda>) => void;
  onSaveCurrent: () => void;
}

export default function AgendaEditor({ agenda, onUpdateAgenda, onSaveCurrent }: AgendaEditorProps) {
  const handleItemChange = (itemId: string, field: keyof AgendaItem, value: any) => {
    const updatedItems = agenda.items.map((item) => {
      if (item.id === itemId) {
        return { ...item, [field]: value };
      }
      return item;
    });
    onUpdateAgenda({ items: updatedItems });
  };

  const handleAddItem = () => {
    const newItem: AgendaItem = {
      id: `custom-item-${Date.now()}`,
      title: "New Topic",
      timeAllocated: 10,
      description: "Briefly outline objectives and discussion points here.",
      presenter: "Facilitator"
    };
    onUpdateAgenda({ items: [...agenda.items, newItem] });
  };

  const handleDeleteItem = (itemId: string) => {
    const updatedItems = agenda.items.filter((item) => item.id !== itemId);
    onUpdateAgenda({ items: updatedItems });
  };

  const totalAllocated = agenda.items.reduce((sum, item) => sum + item.timeAllocated, 0);
  const isBudgetMatched = totalAllocated === agenda.duration;

  return (
    <div className="space-y-6 text-left" id="agenda-editor-view">
      {/* Save Status & Time Budget Notification */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          {isBudgetMatched ? (
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="text-xs text-slate-400 font-medium">Time Budget Matching</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5">
              {totalAllocated}m of {agenda.duration}m target duration allocated.
            </p>
          </div>
        </div>

        {!isBudgetMatched && (
          <p className="text-[10px] text-amber-600 bg-amber-50 border border-amber-100/50 px-2.5 py-1 rounded font-medium max-w-xs leading-relaxed">
            Adjust the individual agenda times so they add up to exactly {agenda.duration} minutes.
          </p>
        )}

        <button
          onClick={onSaveCurrent}
          className="ml-auto py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow transition-all"
        >
          <Save className="w-3.5 h-3.5" />
          Save Changes to History
        </button>
      </div>

      {/* Main Core Form Block */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm space-y-5">
        <h3 className="text-sm font-bold text-slate-800 tracking-tight border-b border-slate-100 pb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-indigo-500" />
          General Metadata
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-slate-500 tracking-wide uppercase font-mono">
              Meeting Title
            </label>
            <input
              type="text"
              value={agenda.title}
              onChange={(e) => onUpdateAgenda({ title: e.target.value })}
              className="w-full text-xs bg-slate-50 hover:bg-slate-100/30 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-indigo-500 font-semibold text-slate-800 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 tracking-wide uppercase font-mono">
              Meeting Vibe / Tone
            </label>
            <select
              value={agenda.tone}
              onChange={(e) => onUpdateAgenda({ tone: e.target.value })}
              className="w-full text-xs bg-slate-50 hover:bg-slate-100/30 focus:bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 text-slate-700 cursor-pointer transition-all"
            >
              <option value="Warm & Collaborative">Warm & Collaborative</option>
              <option value="Professional & Crisp">Professional & Crisp</option>
              <option value="Fast-paced & Energetic">Fast-paced & Energetic</option>
              <option value="Executive & Formal">Executive & Formal</option>
            </select>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label className="text-xs font-bold text-slate-500 tracking-wide uppercase font-mono">
              Meeting Goal / Objective
            </label>
            <input
              type="text"
              value={agenda.goal}
              onChange={(e) => onUpdateAgenda({ goal: e.target.value })}
              className="w-full text-xs bg-slate-50 hover:bg-slate-100/30 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-indigo-500 text-slate-700 transition-all"
              placeholder="Primary target of the sync..."
            />
          </div>
        </div>
      </div>

      {/* Agenda Segments Table */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            Agenda Slots ({agenda.items.length})
          </h3>
          <button
            onClick={handleAddItem}
            className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slot
          </button>
        </div>

        {/* Dynamic Items Rows */}
        <div className="space-y-4">
          {agenda.items.map((item, index) => {
            return (
              <div
                key={item.id}
                className="p-4 border border-slate-100 bg-slate-50/50 rounded-xl space-y-3.5 relative group hover:border-indigo-100 transition-all"
              >
                {/* Delete Slot button */}
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="absolute right-3 top-3 p-1.5 text-slate-300 hover:text-rose-600 rounded-lg hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete Agenda Segment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                      Topic Name
                    </span>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => handleItemChange(item.id, "title", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 text-slate-800 font-medium transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                      Duration (mins)
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={item.timeAllocated}
                      onChange={(e) => handleItemChange(item.id, "timeAllocated", parseInt(e.target.value) || 0)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 font-mono text-slate-700 transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                      Presenter / Owner
                    </span>
                    <input
                      type="text"
                      value={item.presenter || ""}
                      onChange={(e) => handleItemChange(item.id, "presenter", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 text-slate-700 transition-all"
                      placeholder="e.g. Facilitator, Product Lead"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                    Segment Detail & Objectives
                  </span>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => handleItemChange(item.id, "description", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 text-slate-600 transition-all leading-relaxed resize-none font-light"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
