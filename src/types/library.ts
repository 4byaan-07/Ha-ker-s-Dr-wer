export type AccessType = 'Read here' | 'Preview' | 'Free at source' | 'Catalog only';

export type ReaderViewMode = 'pdf' | 'pages' | 'scroll' | 'google' | 'archive';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Unclassified';

export type CoverStyle =
  | 'concentric-rings'
  | 'spiral-ellipse'
  | 'stacked-layers'
  | 'nested-squares'
  | 'angled-shards'
  | 'radial-burst'
  | 'circuit-grid'
  | 'wave-horizon';

export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  diagram?: string;
  paragraphs: string[];
  keyTakeaways: string[];
}

export interface BookPage {
  pageNumber: number;
  totalPages: number;
  chapterIndex: number;
  chapterNumber: number;
  chapterTitle: string;
  chapterSummary: string;
  isChapterStart: boolean;
  isChapterEnd: boolean;
  diagram?: string;
  paragraphs: string[];
  keyTakeaways: string[];
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  year: number;
  announced?: boolean;
  access: AccessType;
  category: string;
  topics: string[];
  difficulty: DifficultyLevel;
  pagesOrChapters: string;
  description: string;
  publisher?: string;
  isbn?: string;
  googleBooksId?: string;
  googleCoverId?: string;
  olCoverId?: string | number;
  coverImage?: string;
  internetArchiveId?: string;
  googleFullView?: boolean;
  pdfId?: string;
  isBugBounty?: boolean;
  externalUrl?: string;
  coverStyle: CoverStyle;
  coverPalette: {
    bg: string;
    accent: string;
    text: string;
  };
  chapters?: Chapter[];
}

export interface GoogleBookMetadata {
  volumeId: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  pageCount?: number;
  categories: string[];
  isbn10?: string;
  isbn13?: string;
  previewLink?: string;
  infoLink?: string;
  embeddable: boolean;
  viewability: 'NO_PAGES' | 'PARTIAL' | 'ALL_PAGES' | 'UNKNOWN';
  publicDomain: boolean;
  thumbnail?: string;
}

export interface BugBountyReport {
  id: string;
  title: string;
  researcher: string;
  platform: string;
  vulnType: string;
  tags?: string[];
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  bounty?: string;
  year: number;
  target: string;
  summary: string;
  impact: string;
  stepsToReproduce: string[];
  remediation: string;
  sourceUrl: string;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  level: DifficultyLevel;
  estimatedHours: string;
  bookIds: string[];
}

export interface CustomList {
  id: string;
  name: string;
  createdAt: number;
  bookIds: string[];
}

export interface ReadingProgress {
  bookId: string;
  chapterIndex: number;
  pageIndex?: number;
  updatedAt: number;
}

export interface LocalDocument {
  id: string;
  name: string;
  sizeBytes: number;
  type: 'text' | 'html' | 'pdf';
  content: string;
  pageCount?: number;
  addedAt: number;
}

export type ReaderTheme = 'obsidian' | 'sepia' | 'eink' | 'contrast';

export interface StudyNote {
  id: string;
  bookId: string;
  chapterIndex: number;
  chapterTitle: string;
  content: string;
  highlightText?: string;
  updatedAt: number;
}

export interface PracticeLab {
  id: string;
  title: string;
  provider:
    | 'PortSwigger'
    | 'TryHackMe'
    | 'Hack The Box'
    | 'CryptoHack'
    | 'CyberDefenders'
    | 'OverTheWire';
  topics: string[];
  difficulty: DifficultyLevel;
  summary: string;
  url: string;
}

export interface CveEntry {
  id: string;
  cveId: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  cvss: number;
  year: number;
  affectedProduct: string;
  mitreId: string;
  mitreTactic: string;
  payloadCue: string;
  summary: string;
  topics: string[];
  searchKeywords: string[];
}

export interface SkillBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface ShelfState {
  savedBookIds: string[];
  lists: CustomList[];
  progress: Record<string, ReadingProgress>;
  bookmarks: Record<string, number[]>;
  fontSize: number;
  localDocs: LocalDocument[];
  readerTheme: ReaderTheme;
  notes: StudyNote[];
  offlineBookIds: string[];
  activityDates: string[];
  exploredBookIds: string[];
}

export type SortOption = 'relevance' | 'newest' | 'oldest' | 'title';

export interface CatalogFilter {
  query: string;
  topic: string;
  year: number | null;
  difficulty: DifficultyLevel | '';
  access: AccessType | '';
  bugBountyOnly: boolean;
  freeFullTextOnly: boolean;
  includeAnnounced: boolean;
  sort: SortOption;
}

export type AppView =
  | { page: 'home' }
  | { page: 'browse'; preset?: string }
  | { page: 'reports' }
  | { page: 'paths' }
  | { page: 'new' }
  | { page: 'search' }
  | { page: 'shelf' }
  | { page: 'read'; bookId: string; chapterIndex?: number; pageIndex?: number }
  | { page: 'shared'; listName: string; bookIds: string[] }
  | { page: 'privacy' };

export interface CreatorProfile {
  name: string;
  brand: string;
  role: string;
  location: string;
  portfolioUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  email: string;
  whatsappUrl: string;
}
