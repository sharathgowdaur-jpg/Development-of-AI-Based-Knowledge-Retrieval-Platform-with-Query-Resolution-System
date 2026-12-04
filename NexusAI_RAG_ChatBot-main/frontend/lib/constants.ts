import { 
  MessageSquare, Database, Search, FileText, 
  LayoutDashboard, ShieldCheck, 
  Users, Cloud, FileQuestion, Server
} from "lucide-react";

export const NAV_LINKS = [
  { name: "Workspace", href: "/" },
  { name: "Settings", href: "/settings" },
];

export const TRUSTED_TECH = [
  "Fast Search", "Document Citations", "PDF & Word Support", "Instant Answers", 
  "Private Storage", "Next.js", "TypeScript", "Tailwind CSS", 
  "Smart Filtering", "Clear Summaries", "Vercel", "High Accuracy"
];

export const FEATURES = [
  {
    title: "Document Q&A Chat",
    description: "Ask questions and get direct, verified answers based specifically on your uploaded files.",
    icon: MessageSquare,
  },
  {
    title: "Multi-Format Support",
    description: "Easily upload and read documents in PDF, TXT, and Word (DOCX) formats.",
    icon: Database,
  },
  {
    title: "Instant Smart Search",
    description: "Quickly finds the exact paragraphs and sections you need across all your files.",
    icon: Search,
  },
  {
    title: "Page-by-Page Reading",
    description: "Keeps page numbers and sections intact so every answer can be checked at the source.",
    icon: FileText,
  },
  {
    title: "Clear, Direct Answers",
    description: "Provides straightforward explanations in plain English without robotic jargon.",
    icon: FileQuestion,
  },
  {
    title: "Workspace Overview",
    description: "Monitor your uploaded files, page counts, and recent activity in a clean dashboard.",
    icon: LayoutDashboard,
  },
  {
    title: "Private & Secure",
    description: "Your files stay strictly isolated to your private workspace session.",
    icon: ShieldCheck,
  },
  {
    title: "Verified Citations",
    description: "Every answer tells you exactly which document and page number the information came from.",
    icon: FileQuestion,
  },
  {
    title: "File Management",
    description: "A centralized place to upload, inspect, organize, and delete documents at any time.",
    icon: Server,
  },
  {
    title: "Reliable Cloud Hosting",
    description: "Built for speed and uptime with modern serverless cloud infrastructure.",
    icon: Cloud,
  },
  {
    title: "Conversational Flow",
    description: "Ask follow-up questions naturally while keeping your document context active.",
    icon: Users,
  },
];

export const HOW_IT_WORKS = [
  { step: "1", title: "Upload", description: "Upload your PDF, Word, or text documents." },
  { step: "2", title: "Read", description: "Info reads and structures the text page by page." },
  { step: "3", title: "Index", description: "A quick search index is prepared so facts can be located instantly." },
  { step: "4", title: "Ask", description: "Type any question naturally in plain language." },
  { step: "5", title: "Match", description: "The system finds the exact sections relevant to your question." },
  { step: "6", title: "Answer", description: "You get a clear, helpful answer with exact page citations." },
];

export const ROADMAP_PHASES = [
  {
    phase: "Phase 1",
    title: "Core Foundation",
    statusLabel: "COMPLETED",
    status: "completed",
    items: [
      "Document upload and parsing",
      "Format support for PDF, Word, and text",
      "Secure storage",
      "Fast response engine"
    ],
  },
  {
    phase: "Phase 2",
    title: "Smart Q&A Pipeline",
    statusLabel: "COMPLETED",
    status: "completed",
    items: [
      "Page-aware indexing",
      "Instant search matching",
      "Direct source citations",
      "Follow-up question support"
    ],
  },
  {
    phase: "Phase 3",
    title: "Modern Web Interface",
    statusLabel: "COMPLETED",
    status: "completed",
    items: [
      "Minimalist black & white design",
      "Interactive Q&A chat",
      "Document manager",
      "Real-time streaming answers"
    ],
  },
  {
    phase: "Phase 4",
    title: "User Experience & Reliability",
    statusLabel: "COMPLETED",
    status: "completed",
    items: [
      "Clear, user-friendly answers",
      "Export chat to PDF",
      "Document search & filters",
      "Private workspace sessions"
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: "What is Info?",
    answer: "Info is a document workspace that lets you upload your files (PDF, Word, or text) and ask questions to get accurate, clear answers backed by exact source citations.",
  },
  {
    question: "How does Info find answers in my files?",
    answer: "When you upload a document, Info reads and indexes each section. When you ask a question, it finds the most relevant paragraphs and summarizes the answer clearly, pointing you to the exact page.",
  },
  {
    question: "Are my documents kept private?",
    answer: "Yes. Your files are isolated to your workspace session, ensuring only you have access to your uploaded documents.",
  },
  {
    question: "What file formats can I upload?",
    answer: "Info supports PDF (.pdf), Microsoft Word (.docx), and Plain Text (.txt) files up to 10MB.",
  },
  {
    question: "How do I check where an answer came from?",
    answer: "Every response includes verified citations displaying the document name, page number, and the exact excerpt used to answer your question.",
  },
];
