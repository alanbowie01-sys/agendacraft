import React, { useState, useEffect } from "react";
import { 
  FileText, Calendar, Clock, ChevronRight, Download, Copy, RefreshCw, 
  Settings, Check, HelpCircle, ArrowLeft, LayoutDashboard, Sliders, 
  MessageSquare, Sparkles, AlertCircle
} from "lucide-react";
import { MeetingAgenda, AgendaItem, ActionItem, GenerationParams } from "./types";
import Sidebar from "./components/Sidebar";
import UploadZone from "./components/UploadZone";
import AgendaTimeline from "./components/AgendaTimeline";
import MeetingPlayer from "./components/MeetingPlayer";
import ActionTracker from "./components/ActionTracker";
import AgendaEditor from "./components/AgendaEditor";

export default function App() {
  // Saved history in localStorage
  const [history, setHistory] = useState<MeetingAgenda[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // Active agenda states
  const [currentAgenda, setCurrentAgenda] = useState<MeetingAgenda | null>(null);
  const [activeTab, setActiveTab] = useState<"timeline" | "player" | "actions" | "editor">("timeline");

  // Generator inputs
  const [filePayload, setFilePayload] = useState<{ fileData: string; fileName: string; fileType: string; fileSize: number } | null>(null);
  const [duration, setDuration] = useState<number>(30);
  const [meetingType, setMeetingType] = useState<string>("Brainstorming Session");
  const [tone, setTone] = useState<string>("Warm & Collaborative");
  const [textNotes, setTextNotes] = useState<string>("");
  const [specialInstructions, setSpecialInstructions] = useState<string>("");

  // Loading & Feedback
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [copiedState, setCopiedState] = useState<"markdown" | "text" | null>(null);

  // Quick preset meeting types
  const meetingPresets = [
    { name: "Brainstorming", icon: Sparkles },
    { name: "Status Sync", icon: RefreshCw },
    { name: "Project Kickoff", icon: Calendar },
    { name: "Executive Review", icon: LayoutDashboard },
    { name: "1-on-1 Feedback", icon: MessageSquare },
    { name: "Retrospective", icon: RotateIcon }
  ];

  function RotateIcon(props: any) {
    return <RefreshCw {...props} className={props.className + " rotate-180"} />;
  }

  // Load history on mount
  useEffect(() => {
    const rawHistory = localStorage.getItem("agenda_crafter_history");
    if (rawHistory) {
      try {
        const parsed = JSON.parse(rawHistory);
        setHistory(parsed);
      } catch (err) {
        console.error("Error loading localStorage history", err);
      }
    }
  }, []);

  // Save history helper
  const saveHistoryList = (newList: MeetingAgenda[]) => {
    setHistory(newList);
    localStorage.setItem("agenda_crafter_history", JSON.stringify(newList));
  };

  // Select an agenda from history
  const handleSelectAgenda = (agenda: MeetingAgenda) => {
    setCurrentAgenda(agenda);
    setSelectedId(agenda.id);
    setActiveTab("timeline");
  };

  // Delete an agenda from history
  const handleDeleteAgenda = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = history.filter((item) => item.id !== id);
    saveHistoryList(filtered);
    if (selectedId === id) {
      setCurrentAgenda(null);
      setSelectedId(null);
    }
  };

  // Clean form & start fresh creator
  const handleStartNew = () => {
    setCurrentAgenda(null);
    setSelectedId(null);
    setFilePayload(null);
    setDuration(30);
    setMeetingType("Brainstorming Session");
    setTone("Warm & Collaborative");
    setTextNotes("");
    setSpecialInstructions("");
    setGenerationError(null);
  };

  // Call the server API
  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    
    // Simulate multi-stage visual loader steps
    const loaderSteps = [
      "Analyzing uploaded resources...",
      "Extracting critical notes structure...",
      "Consulting Gemini flash core models...",
      "Allocating timeline blocks and presenter roles...",
      "Generating strategic discussion questions...",
      "Assembling finished meeting dashboard..."
    ];

    let currentStepIdx = 0;
    setGenerationStep(loaderSteps[currentStepIdx] || "");

    const interval = setInterval(() => {
      currentStepIdx++;
      if (currentStepIdx < loaderSteps.length) {
        setGenerationStep(loaderSteps[currentStepIdx] || "");
      }
    }, 2000);

    try {
      const response = await fetch("/api/agenda/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData: filePayload?.fileData || null,
          fileName: filePayload?.fileName || null,
          fileType: filePayload?.fileType || null,
          textNotes,
          duration,
          meetingType,
          tone,
          specialInstructions
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      
      const newAgenda: MeetingAgenda = {
        ...data,
        id: `agenda-${Date.now()}`,
        createdAt: new Date().toISOString(),
        meetingType,
        tone,
        specialInstructions,
        notes: textNotes,
        fileName: filePayload?.fileName
      };

      // Add to history and update state
      const updatedHistory = [newAgenda, ...history];
      saveHistoryList(updatedHistory);
      setCurrentAgenda(newAgenda);
      setSelectedId(newAgenda.id);
      setActiveTab("timeline");

    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Could not generate agenda. Please verify server connectivity.");
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  // Update segments of current agenda inline
  const handleUpdateAgendaItems = (newItems: AgendaItem[]) => {
    if (!currentAgenda) return;
    const updated = { ...currentAgenda, items: newItems };
    setCurrentAgenda(updated);
    updateHistoryListWith(updated);
  };

  // Update action items checklist
  const handleUpdateActionItems = (newActions: ActionItem[]) => {
    if (!currentAgenda) return;
    const updated = { ...currentAgenda, actionItems: newActions };
    setCurrentAgenda(updated);
    updateHistoryListWith(updated);
  };

  // General field updates
  const handleUpdateAgenda = (partial: Partial<MeetingAgenda>) => {
    if (!currentAgenda) return;
    const updated = { ...currentAgenda, ...partial };
    setCurrentAgenda(updated);
    updateHistoryListWith(updated);
  };

  // Synchronize edits with the localStorage history
  const updateHistoryListWith = (agenda: MeetingAgenda) => {
    const updatedHistory = history.map((item) => (item.id === agenda.id ? agenda : item));
    saveHistoryList(updatedHistory);
  };

  const handleSaveCurrent = () => {
    if (currentAgenda) {
      updateHistoryListWith(currentAgenda);
      alert("Agenda changes saved successfully to history!");
    }
  };

  // EXPORTS
  const generateMarkdownExport = (): string => {
    if (!currentAgenda) return "";
    
    let md = `# 📅 Meeting Agenda: ${currentAgenda.title}\n\n`;
    md += `**Goal:** ${currentAgenda.goal}\n`;
    md += `**Duration:** ${currentAgenda.duration} minutes\n`;
    md += `**Meeting Format:** ${currentAgenda.meetingType} (${currentAgenda.tone})\n`;
    if (currentAgenda.fileName) {
      md += `**Source File:** ${currentAgenda.fileName}\n`;
    }
    md += `\n---\n\n## 🕒 Timeline Segments\n\n`;

    currentAgenda.items.forEach((item, index) => {
      md += `### ${index + 1}. ${item.title} (${item.timeAllocated} mins)\n`;
      if (item.presenter) md += `*Presenter: ${item.presenter}*\n`;
      md += `\n${item.description}\n\n`;
    });

    if (currentAgenda.actionItems.length > 0) {
      md += `---\n\n## 📝 Action Items & Deliverables\n\n`;
      currentAgenda.actionItems.forEach((item) => {
        md += `- [${item.completed ? "x" : " "}] **${item.task}** (Owner: ${item.owner})\n`;
      });
      md += `\n`;
    }

    if (currentAgenda.suggestedQuestions.length > 0) {
      md += `---\n\n## 💬 Facilitator Discussion Prompts\n\n`;
      currentAgenda.suggestedQuestions.forEach((q) => {
        md += `- ${q}\n`;
      });
    }

    return md;
  };

  const generatePlainTextExport = (): string => {
    if (!currentAgenda) return "";
    
    let txt = `MEETING AGENDA: ${currentAgenda.title.toUpperCase()}\n`;
    txt += `=========================================\n`;
    txt += `Goal: ${currentAgenda.goal}\n`;
    txt += `Duration: ${currentAgenda.duration} mins\n`;
    txt += `Format: ${currentAgenda.meetingType} [${currentAgenda.tone}]\n`;
    txt += `=========================================\n\n`;
    txt += `TIMELINE SEGMENTS:\n`;

    currentAgenda.items.forEach((item, idx) => {
      txt += `${idx + 1}. ${item.title} (${item.timeAllocated} mins)\n`;
      if (item.presenter) txt += `   Presenter: ${item.presenter}\n`;
      txt += `   ${item.description}\n\n`;
    });

    if (currentAgenda.actionItems.length > 0) {
      txt += `-----------------------------------------\n`;
      txt += `ACTION ITEMS:\n`;
      currentAgenda.actionItems.forEach((item) => {
        txt += `[${item.completed ? "✓" : " "}] ${item.task} (Owner: ${item.owner})\n`;
      });
      txt += `\n`;
    }

    if (currentAgenda.suggestedQuestions.length > 0) {
      txt += `-----------------------------------------\n`;
      txt += `FACILITATION QUESTIONS:\n`;
      currentAgenda.suggestedQuestions.forEach((q) => {
        txt += `? ${q}\n`;
      });
    }

    return txt;
  };

  const copyExport = (type: "markdown" | "text") => {
    const textToCopy = type === "markdown" ? generateMarkdownExport() : generatePlainTextExport();
    navigator.clipboard.writeText(textToCopy);
    setCopiedState(type);
    setTimeout(() => setCopiedState(null), 2000);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800 antialiased" id="main-applet-root">
      {/* Persistent Left Sidebar */}
      <Sidebar
        history={history}
        selectedId={selectedId}
        onSelect={handleSelectAgenda}
        onDelete={handleDeleteAgenda}
        onStartNew={handleStartNew}
      />

      {/* Main Panel */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Main Workspace Scroll Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* NO ACTIVE AGENDA: Display the Creation Dashboard */}
            {!currentAgenda ? (
              <div className="space-y-6 animate-fade-in text-left">
                {/* Header welcome banner */}
                <div className="flex flex-col gap-1.5 border-b border-slate-200/80 pb-5">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase font-mono tracking-widest">
                      v1.2 Release
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">• Powered by Gemini 3.5 Flash</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                    Craft a High-Performance Agenda
                  </h2>
                  <p className="text-sm text-slate-500 font-light max-w-2xl">
                    Upload a design doc, draft specification, pitch, or messy meeting notes. Our AI facilitator constructs a realistic timeline segment with calculated budgets, presenter roles, action lists, and coaching questions.
                  </p>
                </div>

                {/* Form Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column (Upload & Presets) - 2 Columns wide */}
                  <div className="md:col-span-2 space-y-6">
                    {/* File Attachment Card */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                      <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-indigo-500" />
                        Step 1: Upload Source Document
                      </h3>
                      <UploadZone
                        onFileLoaded={setFilePayload}
                        selectedFile={filePayload}
                      />
                    </div>

                    {/* Presets Grid */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                      <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-indigo-500" />
                        Step 2: Format & Vibe Presets
                      </h3>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {meetingPresets.map((preset) => {
                          const PresetIcon = preset.icon;
                          const isSelected = meetingType === preset.name;
                          return (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() => setMeetingType(preset.name)}
                              className={`flex items-center gap-2 p-3.5 rounded-xl border text-xs font-semibold transition-all text-left ${
                                isSelected
                                  ? "border-indigo-500 bg-indigo-50/40 text-indigo-950 ring-2 ring-indigo-500/10"
                                  : "border-slate-150 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              <PresetIcon className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-600 animate-pulse" : "text-slate-400"}`} />
                              {preset.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Raw Text Notepad fallback */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                          <MessageSquare className="w-4 h-4 text-indigo-500" />
                          Step 3: Paste Text Scribbles (Optional)
                        </h3>
                        <span className="text-[10px] text-slate-400 font-mono font-medium">Text Notebook</span>
                      </div>
                      <textarea
                        rows={4}
                        placeholder="Paste transcripts, raw objectives, team names, custom notes, or background context directly here if you don't have a file to attach..."
                        value={textNotes}
                        onChange={(e) => setTextNotes(e.target.value)}
                        className="w-full text-xs bg-slate-50 hover:bg-slate-100/35 focus:bg-white border border-slate-200 rounded-xl p-3 outline-none focus:border-indigo-500 transition-all leading-relaxed font-light resize-none"
                      />
                    </div>
                  </div>

                  {/* Right Column (Timeline & Instructions Tuning) */}
                  <div className="space-y-6">
                    {/* Time Budget Duration Slider */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3.5 text-left">
                      <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono flex items-center gap-1">
                        <Clock className="w-4 h-4 text-indigo-500" />
                        Time Budget
                      </h3>

                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-bold font-display text-slate-800">
                          {duration} <span className="text-xs text-slate-400 font-medium">mins</span>
                        </span>
                        <div className="flex gap-1">
                          {[15, 30, 45, 60, 90].map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setDuration(t)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono transition-colors ${
                                duration === t
                                  ? "bg-indigo-600 text-white"
                                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                              }`}
                            >
                              {t}m
                            </button>
                          ))}
                        </div>
                      </div>

                      <input
                        type="range"
                        min="10"
                        max="180"
                        step="5"
                        value={duration}
                        onChange={(e) => setDuration(parseInt(e.target.value))}
                        className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {/* Vibe selection */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3.5 text-left">
                      <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
                        Agenda Vibe
                      </h3>

                      <div className="space-y-2">
                        {[
                          "Warm & Collaborative",
                          "Professional & Crisp",
                          "Fast-paced & Energetic",
                          "Executive & Formal"
                        ].map((t) => {
                          const isSelected = tone === t;
                          return (
                            <label
                              key={t}
                              onClick={() => setTone(t)}
                              className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                                isSelected
                                  ? "border-indigo-500 bg-indigo-50/30 text-indigo-950"
                                  : "border-slate-100 bg-white text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? "border-indigo-600" : "border-slate-300"}`}>
                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
                              </div>
                              {t}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Special Instructions */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 text-left">
                      <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
                        Facilitation Focus (Optional)
                      </h3>
                      <input
                        type="text"
                        placeholder="e.g., leave 10m Q&A, review targets"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        className="w-full text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>
                  </div>
                </div>

                {/* Compile Launch button */}
                <div className="pt-4 flex flex-col items-center">
                  {generationError && (
                    <div className="w-full mb-4 flex items-start gap-2.5 text-xs text-rose-700 bg-rose-50 p-4 rounded-xl border border-rose-100/80">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold">Generation Failed</p>
                        <p className="font-light leading-relaxed">{generationError}</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:from-indigo-500 disabled:to-violet-500 text-white font-bold rounded-2xl text-sm transition-all shadow-xl shadow-indigo-100 hover:shadow-indigo-200/80 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>Generating: {generationStep}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 fill-indigo-200/10 stroke-[2]" />
                        <span>Craft Meeting Agenda</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* ACTIVE AGENDA LOADED: DISPLAY INTERACTIVE MEETING DASHBOARD */
              <div className="space-y-6 animate-fade-in text-left">
                {/* Back / Navigation bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <button
                    onClick={handleStartNew}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors font-medium bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    New Agenda Form
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Copy Markdown */}
                    <button
                      onClick={() => copyExport("markdown")}
                      className="flex items-center gap-1 text-xs text-slate-600 hover:text-indigo-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm transition-all"
                      title="Copy formatted Markdown to clipboard"
                    >
                      {copiedState === "markdown" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedState === "markdown" ? "Copied!" : "Copy MD"}
                    </button>

                    {/* Copy Plain Text */}
                    <button
                      onClick={() => copyExport("text")}
                      className="flex items-center gap-1 text-xs text-slate-600 hover:text-indigo-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm transition-all"
                      title="Copy plaintext structured agenda to clipboard"
                    >
                      {copiedState === "text" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Download className="w-3.5 h-3.5" />}
                      {copiedState === "text" ? "Copied!" : "Export TXT"}
                    </button>
                  </div>
                </div>

                {/* Dashboard Title Card */}
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
                  {/* Subtle graphical circles in background */}
                  <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute right-1/4 bottom-0 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bold px-2.5 py-0.5 rounded-md text-[9px] uppercase font-mono tracking-wider">
                        {currentAgenda.meetingType}
                      </span>
                      <span className="bg-slate-800/80 border border-slate-700 text-slate-300 font-bold px-2.5 py-0.5 rounded-md text-[9px] uppercase font-mono tracking-wider">
                        {currentAgenda.tone} Vibe
                      </span>
                      {currentAgenda.fileName && (
                        <span className="text-[10px] text-indigo-200/80 truncate max-w-xs bg-indigo-950/40 border border-indigo-800/20 px-2 py-0.5 rounded font-mono">
                          Source: {currentAgenda.fileName}
                        </span>
                      )}
                    </div>

                    <h1 className="text-xl md:text-2xl lg:text-3xl font-black font-display leading-tight tracking-tight max-w-3xl">
                      {currentAgenda.title}
                    </h1>

                    <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-light max-w-2xl italic">
                      "{currentAgenda.goal}"
                    </p>
                  </div>
                </div>

                {/* Dashboard Navigation Tabs */}
                <div className="flex border-b border-slate-200/80 gap-6">
                  {[
                    { id: "timeline", label: "Timeline Overview" },
                    { id: "player", label: "Meeting Player (Live)" },
                    { id: "actions", label: "Action Items & Prompts" },
                    { id: "editor", label: "Fine-Tune Editor" }
                  ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`pb-3 text-xs font-bold tracking-tight border-b-2 transition-all relative ${
                          isActive
                            ? "border-indigo-600 text-slate-900"
                            : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {tab.label}
                        {isActive && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Tab Component Render */}
                <div className="pt-2">
                  {activeTab === "timeline" && (
                    <AgendaTimeline
                      agenda={currentAgenda}
                      onUpdateItems={handleUpdateAgendaItems}
                    />
                  )}

                  {activeTab === "player" && (
                    <MeetingPlayer
                      agenda={currentAgenda}
                    />
                  )}

                  {activeTab === "actions" && (
                    <ActionTracker
                      agenda={currentAgenda}
                      onUpdateActionItems={handleUpdateActionItems}
                    />
                  )}

                  {activeTab === "editor" && (
                    <AgendaEditor
                      agenda={currentAgenda}
                      onUpdateAgenda={handleUpdateAgenda}
                      onSaveCurrent={handleSaveCurrent}
                    />
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
