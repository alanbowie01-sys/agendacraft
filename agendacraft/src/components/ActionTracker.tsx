import React, { useState } from "react";
import { CheckSquare, Square, Plus, User, Trash2, HelpCircle, ClipboardList } from "lucide-react";
import { MeetingAgenda, ActionItem } from "../types";

interface ActionTrackerProps {
  agenda: MeetingAgenda;
  onUpdateActionItems: (items: ActionItem[]) => void;
}

export default function ActionTracker({ agenda, onUpdateActionItems }: ActionTrackerProps) {
  const [newTask, setNewTask] = useState("");
  const [newOwner, setNewOwner] = useState("");
  const [completedQuestions, setCompletedQuestions] = useState<Record<number, boolean>>({});

  const handleToggleAction = (id: string) => {
    const updated = agenda.actionItems.map((item) => {
      if (item.id === id) {
        return { ...item, completed: !item.completed };
      }
      return item;
    });
    onUpdateActionItems(updated);
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const newItem: ActionItem = {
      id: `custom-act-${Date.now()}`,
      task: newTask.trim(),
      owner: newOwner.trim() || "All",
      completed: false
    };

    onUpdateActionItems([...agenda.actionItems, newItem]);
    setNewTask("");
    setNewOwner("");
  };

  const handleDeleteAction = (id: string) => {
    const updated = agenda.actionItems.filter((item) => item.id !== id);
    onUpdateActionItems(updated);
  };

  const toggleQuestionCompleted = (index: number) => {
    setCompletedQuestions((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="action-tracker-view">
      {/* Action Items List (Left Side) */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-indigo-500" />
              Action Items & Deliverables
            </h3>
            <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md">
              {agenda.actionItems.filter((i) => i.completed).length} / {agenda.actionItems.length} Done
            </span>
          </div>

          {/* List */}
          <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {agenda.actionItems.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <p className="text-xs">No action items defined yet.</p>
                <p className="text-[10px] text-slate-300 mt-1">Add action items below to assign follow-ups.</p>
              </div>
            ) : (
              agenda.actionItems.map((item) => {
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      item.completed
                        ? "bg-slate-50 border-slate-100 text-slate-400"
                        : "bg-white border-slate-100 hover:border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <button
                        onClick={() => handleToggleAction(item.id)}
                        className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
                      >
                        {item.completed ? (
                          <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0 text-left">
                        <p
                          className={`text-xs font-medium leading-relaxed ${
                            item.completed ? "line-through text-slate-400 font-light" : "text-slate-800"
                          }`}
                        >
                          {item.task}
                        </p>
                        {item.owner && (
                          <span className="flex items-center gap-1 text-[9px] text-slate-400 font-medium mt-1 font-mono">
                            <User className="w-2.5 h-2.5" />
                            Owner: <span className="text-slate-600 font-semibold">{item.owner}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteAction(item.id)}
                      className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-rose-50 transition-all shrink-0 ml-2"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Add Action Item Form */}
        <form onSubmit={handleAddAction} className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-2">
            <input
              type="text"
              placeholder="New follow-up task..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="Owner (e.g. Lead)"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              className="w-full text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 rounded-xl px-2 py-2 outline-none focus:border-indigo-500 transition-all"
            />
            <button
              type="submit"
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-sm flex items-center justify-center shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </div>

      {/* Discussion Sparks Panel (Right Side) */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2 mb-5">
            <HelpCircle className="w-5 h-5 text-indigo-500" />
            Facilitation Prompts & Gaps
          </h3>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {agenda.suggestedQuestions.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <p className="text-xs">No discussion prompts prepared.</p>
              </div>
            ) : (
              agenda.suggestedQuestions.map((question, qIdx) => {
                const isDone = completedQuestions[qIdx];
                return (
                  <div
                    key={qIdx}
                    onClick={() => toggleQuestionCompleted(qIdx)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isDone
                        ? "bg-slate-50 border-slate-100 text-slate-400"
                        : "bg-indigo-50/20 border-indigo-100/40 hover:border-indigo-200 hover:bg-indigo-50/40 text-slate-700"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center border mt-0.5 shrink-0 transition-colors ${
                          isDone
                            ? "bg-slate-300 border-slate-300 text-white"
                            : "border-indigo-400 bg-white text-indigo-600"
                        }`}
                      >
                        {isDone && <span className="text-[8px] font-bold">✓</span>}
                      </div>
                      <p
                        className={`text-xs leading-relaxed font-medium ${
                          isDone ? "line-through text-slate-400 font-light" : "text-slate-700"
                        }`}
                      >
                        {question}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-[10px] text-slate-400 font-medium">
          <span className="p-1 bg-amber-50 text-amber-600 rounded">Pro Tip</span>
          <span>Use these prompts during silent slots or to challenge the team to uncover hidden risks.</span>
        </div>
      </div>
    </div>
  );
}
