import React from "react";
import { Calendar, Trash2, Clock, Plus, ChevronRight, FileText } from "lucide-react";
import { MeetingAgenda } from "../types";

interface SidebarProps {
  history: MeetingAgenda[];
  selectedId: string | null;
  onSelect: (agenda: MeetingAgenda) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onStartNew: () => void;
}

export default function Sidebar({ history, selectedId, onSelect, onDelete, onStartNew }: SidebarProps) {
  const formatDate = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch {
      return "Saved Agenda";
    }
  };

  return (
    <div className="w-full md:w-80 border-r border-slate-200 bg-white flex flex-col h-full shrink-0" id="sidebar-container">
      {/* Title Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl text-white shadow-md shadow-indigo-100">
            <FileText className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 tracking-tight font-display">
              Agenda Crafter
            </h1>
            <p className="text-xs text-slate-400 font-medium">Chief of Staff AI</p>
          </div>
        </div>
      </div>

      {/* Primary Call to Action */}
      <div className="p-4 border-b border-slate-100">
        <button
          onClick={onStartNew}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-100 hover:shadow-indigo-200/80 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Craft New Agenda
        </button>
      </div>

      {/* History List Header */}
      <div className="p-4 pb-2">
        <span className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
          Saved Agendas ({history.length})
        </span>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {history.length === 0 ? (
          <div className="p-6 text-center text-slate-400">
            <Calendar className="w-8 h-8 stroke-[1.25] text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-light">No saved agendas yet.</p>
            <p className="text-[10px] text-slate-300 mt-1">Generated agendas auto-save locally.</p>
          </div>
        ) : (
          history.map((agenda) => {
            const isSelected = selectedId === agenda.id;
            return (
              <div
                key={agenda.id}
                onClick={() => onSelect(agenda)}
                className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                  isSelected
                    ? "bg-indigo-50/70 border border-indigo-100 text-indigo-900"
                    : "bg-transparent border border-transparent hover:bg-slate-50 text-slate-700 hover:text-slate-900"
                }`}
              >
                <div className="flex-1 min-w-0 pr-3">
                  <h4 className="text-xs font-semibold truncate text-slate-800 group-hover:text-slate-950">
                    {agenda.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-medium">
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md text-[9px] font-semibold uppercase tracking-wider font-mono">
                      {agenda.meetingType}
                    </span>
                    <span className="flex items-center gap-0.5 font-mono">
                      <Clock className="w-3 h-3" />
                      {agenda.duration}m
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-1 font-light">
                    {formatDate(agenda.createdAt)}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => onDelete(agenda.id, e)}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Delete saved agenda"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className={`w-4 h-4 ${isSelected ? "text-indigo-500" : "text-slate-300"}`} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
