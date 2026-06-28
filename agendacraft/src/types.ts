export interface AgendaItem {
  id: string;
  timeAllocated: number; // in minutes
  title: string;
  description: string;
  presenter?: string;
}

export interface ActionItem {
  id: string;
  task: string;
  owner: string;
  completed: boolean;
}

export interface MeetingAgenda {
  id: string;
  title: string;
  goal: string;
  duration: number; // total in minutes
  items: AgendaItem[];
  actionItems: ActionItem[];
  suggestedQuestions: string[];
  createdAt: string;
  meetingType: string;
  tone: string;
  specialInstructions?: string;
  notes?: string;
  fileName?: string;
}

export interface GenerationParams {
  duration: number;
  meetingType: string;
  tone: string;
  specialInstructions: string;
  textNotes: string;
}
