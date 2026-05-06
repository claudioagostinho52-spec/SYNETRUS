export interface Startup {
  id: string;
  name: string;
  category: string;
  description: string;
  content: string;
  logoUrl?: string;
  websiteUrl?: string;
  tags: string[];
  featured: boolean;
  createdAt: any;
}

export interface Idea {
  id: string;
  title: string;
  category: string;
  description: string;
  createdAt: any;
}

export interface SiteStats {
  views: number;
  lastUpdated: any;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  fromAdmin: boolean;
  timestamp: any;
}

export type Category = 'Tecnologia' | 'Finanças' | 'Social' | 'IA' | 'Todos';
