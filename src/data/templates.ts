import { CrisisTemplate } from "../types";

export const CRISIS_TEMPLATES: CrisisTemplate[] = [
  {
    id: "exam_tomorrow",
    title: "Exam Tomorrow Morning",
    emoji: "📚",
    tagline: "Zero study, maximum panic, 8 hours to dawn. Let's pass this.",
    defaultTimeHours: 4,
    panicLevel: "Critical",
    context: "student",
    promptTemplate: "I have a major exam tomorrow morning that I haven't prepared for. I need to triage the material, identify core concepts, and memorize enough to pass without getting completely overwhelmed."
  },
  {
    id: "project_due_2h",
    title: "Project Due in 2 Hours",
    emoji: "💻",
    tagline: "Unfinished code, missing slides, ticking clock. Save the deliverable.",
    defaultTimeHours: 2,
    panicLevel: "Critical",
    context: "professional",
    promptTemplate: "My project deadline is in exactly 2 hours. The core features are half-baked, the presentation slides are incomplete, and I need a damage control plan to deliver a Minimum Viable Product that won't destroy my reputation."
  },
  {
    id: "interview_1h",
    title: "Interview in 1 Hour",
    emoji: "💼",
    tagline: "Haven't researched the company or prepared answers. Let's wing it professionally.",
    defaultTimeHours: 1,
    panicLevel: "High",
    context: "professional",
    promptTemplate: "I have an important job interview in 1 hour. I haven't done deep company research, nor have I practiced behavioral questions. Give me a 60-minute emergency cheat-sheet prep guide."
  },
  {
    id: "unprepared_presentation",
    title: "Unprepared Presentation",
    emoji: "🎤",
    tagline: "In front of stakeholders or clients in 3 hours. Structure a compelling pitch fast.",
    defaultTimeHours: 3,
    panicLevel: "High",
    context: "entrepreneur",
    promptTemplate: "I have to deliver a presentation/pitch to critical stakeholders in 3 hours. I have no finished slides and my speaking outline is chaotic. I need a clear structure, key talking points, and visual asset suggestions."
  },
  {
    id: "forgot_bill",
    title: "Forgot a Critical Bill",
    emoji: "💸",
    tagline: "Overdue payment, service cutoff threat, or administrative mess. Let's sort it.",
    defaultTimeHours: 1,
    panicLevel: "Medium",
    context: "general",
    promptTemplate: "I just realized I completely forgot to pay a critical bill or handle an urgent administrative task, and now I'm facing penalties or cancellation threats. I need to prioritize, negotiate, or resolve this immediately."
  },
  {
    id: "client_meeting_911",
    title: "Client Emergency / Prep",
    emoji: "🚨",
    tagline: "Angry client email or unexpected urgent sync request. Defuse and prepare.",
    defaultTimeHours: 1,
    panicLevel: "High",
    context: "entrepreneur",
    promptTemplate: "An angry client just emailed or called for an urgent meeting about a project delay or issue. I have 1 hour to prepare a de-escalating strategy, structure my answers, and regain their trust."
  }
];
