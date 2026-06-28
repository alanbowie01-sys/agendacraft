import React, { useState } from "react";
import { Clock, User, ArrowUp, ArrowDown, Trash2, Calendar, FileText } from "lucide-react";
import { MeetingAgenda, AgendaItem } from "../types";

interface AgendaTimelineProps {
  agenda: MeetingAgenda;
  onUpdateItems: (newItems: AgendaItem[]) => void;
}

export default function AgendaTimeline({ agenda, onUpdateItems }: AgendaTimelineProps) {
  const [startTime, setStartTime] = useState("09:00");

  // Helper to calculate time blocks
  const calculateTimeBlocks = () => {
    const blocks: { start: string; end: string }[] = [];
    let [hours, minutes] = startTime.split(":").map(Number);

    agenda.items.forEach((item) => {
      const startStr = formatTime(hours, minutes);
      
      // Add duration
      minutes += item.timeAllocated;
      hours += Math.floor(minutes / 60);
      minutes = minutes % 60;
      hours = hours % 24;

      const endStr = formatTime(hours, minutes);
      blocks.push({ start: startStr, end: endStr });
    });

    return blocks;
  };

  const formatTime = (h: number, m: number): string => {
    const ampm = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = m < 10 ? `0${m}` : m;
    return `${displayH}:${displayM} ${ampm}`;
  };

  const timeBlocks = calculateTimeBlocks();

  const handleMove = (index: number, direction: "up" | "down") => {
    const newItems = [...agenda.items];
    if (direction === "up" && index > 0) {
      const temp = newItems[index];
      newItems[index] = newItems[index - 1];
      newItems[index - 1] = temp;
    } else if (direction === "down" && index < newItems.length - 1) {
      const temp = newItems[index];
      newItems[index] = newItems[index + 1];
      newItems[index + 1] = temp;
    }
    onUpdateItems(newItems);
  };

  const handleDelete = (id: string) => {
    const newItems = agenda.items.filter((item) => item.id !== id);
    onUpdateItems(newItems);
  };

  return (
    <div className="space-y-6" id="agenda-timeline-view">
      {/* Facilitation Details Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-indigo-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-400 font-medium">Auto-Calculated Clock</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-semibold text-slate-600">Start Time:</span>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="text-xs font-mono font-bold bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded px-2 py-0.5 outline-none focus:border-indigo-500 cursor-pointer transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-emerald-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-400 font-medium">Meeting Budget</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5">
              {agenda.items.reduce((sum, item) => sum + item.timeAllocated, 0)}m / {agenda.duration}m Allocated
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs bg-indigo-50 text-indigo-700 font-medium px-3 py-1.5 rounded-lg border border-indigo-100/50">
          <span className="font-semibold uppercase tracking-wider text-[10px] font-mono">{agenda.tone}</span>
          <span className="text-indigo-300">|</span>
          <span>{agenda.meetingType}</span>
        </div>
      </div>

      {/* Goal Summary Card */}
      {agenda.goal && (
        <div className="bg-indigo-50/40 border border-indigo-100/80 rounded-2xl p-4 flex items-start gap-3">
          <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg shrink-0 mt-0.5">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-indigo-900 tracking-wider uppercase font-mono">
              Meeting Goal / Target Outcome
            </h4>
            <p className="text-sm text-slate-700 mt-1 font-medium italic">
              "{agenda.goal}"
            </p>
          </div>
        </div>
      )}

      {/* Vertical Timeline Track */}
      <div className="relative pl-6 border-l-2 border-slate-100 space-y-6 ml-3">
        {agenda.items.map((item, index) => {
          const times = timeBlocks[index];
          return (
            <div key={item.id} className="relative group">
              {/* Left Timeline marker dot */}
              <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-2 border-indigo-500 bg-white group-hover:bg-indigo-500 transition-colors duration-200 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-indigo-500 group-hover:bg-white rounded-full" />
              </div>

              {/* Time Indicator pill */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold font-mono text-indigo-600 bg-indigo-50/70 border border-indigo-100/30 px-2 py-0.5 rounded-md shadow-sm">
                  {times?.start} - {times?.end}
                </span>
                <span className="text-[11px] font-semibold text-slate-400 font-mono">
                  ({item.timeAllocated} mins)
                </span>
              </div>

              {/* Content Card */}
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 flex items-start gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-800 text-sm group-hover:text-indigo-900 transition-colors duration-200">
                      {item.title}
                    </h3>
                    
                    {item.presenter && (
                      <span className="flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full border border-slate-200/50">
                        <User className="w-2.5 h-2.5 text-slate-400" />
                        {item.presenter}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed font-light whitespace-pre-line">
                    {item.description}
                  </p>
                </div>

                {/* Fine-Tuning Actions */}
                <div className="flex flex-col gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button
                    onClick={() => handleMove(index, "up")}
                    disabled={index === 0}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30 transition-all"
                    title="Move section up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMove(index, "down")}
                    disabled={index === agenda.items.length - 1}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30 transition-all"
                    title="Move section down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition-all"
                    title="Remove section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
