import React, { useState, useEffect } from "react";
import { Play, Pause, SkipForward, RotateCcw, Check, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { MeetingAgenda, AgendaItem } from "../types";

interface MeetingPlayerProps {
  agenda: MeetingAgenda;
}

export default function MeetingPlayer({ agenda }: MeetingPlayerProps) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  const activeItem = agenda.items[activeItemIndex];

  // Initialize timer for active item
  useEffect(() => {
    if (activeItem) {
      setTimeLeft(activeItem.timeAllocated * 60);
    }
  }, [activeItemIndex, activeItem]);

  // Handle countdown interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      // Play a gentle notify alert if possible, or just complete
      markActiveCompleted();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  const markActiveCompleted = () => {
    if (activeItem) {
      setCompletedItems((prev) => ({ ...prev, [activeItem.id]: true }));
    }
  };

  const handleNext = () => {
    markActiveCompleted();
    if (activeItemIndex < agenda.items.length - 1) {
      setActiveItemIndex((prev) => prev + 1);
    } else {
      setIsRunning(false);
    }
  };

  const handlePrev = () => {
    if (activeItemIndex > 0) {
      setActiveItemIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setActiveItemIndex(0);
    setCompletedItems({});
    if (agenda.items[0]) {
      setTimeLeft(agenda.items[0].timeAllocated * 60);
    }
  };

  const togglePlay = () => {
    setIsRunning(!isRunning);
  };

  const formatTimer = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!activeItem) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>No agenda segments available to run.</p>
      </div>
    );
  }

  const activeDurationInSeconds = activeItem.timeAllocated * 60;
  const percentage = ((activeDurationInSeconds - timeLeft) / activeDurationInSeconds) * 100;
  const isTimeOver = timeLeft === 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="meeting-player-dashboard">
      {/* Active Presenter Screen (Left/Center - 2 Columns) */}
      <div className="lg:col-span-2 flex flex-col justify-between bg-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden min-h-[460px]">
        {/* Subtle decorative grid in background */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-indigo-400 border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 rounded-full">
            Active Segment {activeItemIndex + 1} of {agenda.items.length}
          </span>
          {activeItem.presenter && (
            <span className="text-xs text-slate-300 flex items-center gap-1.5 bg-slate-800/80 px-3 py-1 rounded-lg border border-slate-700/50">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Presenter: <strong className="text-white">{activeItem.presenter}</strong>
            </span>
          )}
        </div>

        {/* Big Counter Display */}
        <div className="relative z-10 flex flex-col items-center justify-center py-6">
          <h2 className="text-2xl md:text-3xl font-bold font-display text-center tracking-tight max-w-lg mb-1 leading-tight">
            {activeItem.title}
          </h2>
          <p className="text-xs text-slate-400 font-mono mb-6 bg-slate-800/40 px-3 py-0.5 rounded">
            Allocated: {activeItem.timeAllocated} mins
          </p>

          <div className="text-6xl md:text-7xl font-bold font-mono tracking-tighter text-indigo-100 select-none">
            {formatTimer(timeLeft)}
          </div>

          {isTimeOver && (
            <div className="mt-4 flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-lg animate-pulse">
              <AlertCircle className="w-3.5 h-3.5" />
              Time's up! Move to next topic.
            </div>
          )}
        </div>

        {/* Progress Bar & Player Controls */}
        <div className="relative z-10 space-y-6">
          {/* Progress bar */}
          <div className="space-y-1">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>{Math.round(percentage)}% Elapsed</span>
              <span>{formatTimer(timeLeft)} remaining</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handlePrev}
              disabled={activeItemIndex === 0}
              className="p-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 disabled:hover:bg-slate-800 rounded-xl transition-all"
              title="Previous Topic"
            >
              <RotateCcw className="w-4 h-4 text-slate-300" />
            </button>

            <button
              onClick={togglePlay}
              className={`p-4 rounded-full transition-all scale-110 hover:scale-115 active:scale-95 shadow-lg ${
                isRunning
                  ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-amber-500/20"
                  : "bg-indigo-500 text-white hover:bg-indigo-400 shadow-indigo-500/20"
              }`}
            >
              {isRunning ? <Pause className="w-6 h-6 stroke-[2.5]" /> : <Play className="w-6 h-6 stroke-[2.5]" />}
            </button>

            <button
              onClick={handleNext}
              className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all"
              title={activeItemIndex === agenda.items.length - 1 ? "Finish Meeting" : "Next Topic"}
            >
              <SkipForward className="w-4 h-4 text-slate-300" />
            </button>

            <button
              onClick={handleReset}
              className="p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 rounded-lg text-xs font-semibold ml-4 flex items-center gap-1 transition-all"
            >
              Reset Session
            </button>
          </div>
        </div>
      </div>

      {/* Agenda Checkoff Track (Right - 1 Column) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between min-h-[460px]">
        <div>
          <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-500" />
            Agenda Tracklist
          </h3>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {agenda.items.map((item, index) => {
              const isActive = index === activeItemIndex;
              const isCompleted = completedItems[item.id];

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveItemIndex(index)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? "border-indigo-500 bg-indigo-50/50 text-indigo-950 scale-[1.01]"
                      : isCompleted
                      ? "border-slate-100 bg-slate-50/50 text-slate-400"
                      : "border-slate-100 bg-white hover:border-slate-200 text-slate-700"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isActive
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : (
                      <span className="text-[10px] font-bold font-mono">{index + 1}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isActive ? "text-indigo-950 font-bold" : isCompleted ? "line-through text-slate-400" : "text-slate-800"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.timeAllocated} mins</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-center">
          <p className="text-[10px] font-medium text-slate-400">
            Click any segment to skip directly to it.
          </p>
        </div>
      </div>
    </div>
  );
}
