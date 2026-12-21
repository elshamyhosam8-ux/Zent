export type ServiceType = "Website" | "App" | "Telegram Bot" | "AI" | "Other";
export type CodeStatus = "Unused" | "Used" | "Revoked";
export type Theme = "dark" | "light";
export type Language = "en" | "ar";

export interface AccessCode {
  id: string;
  value: string;
  status: CodeStatus;
  createdAt: string;
  usedAt?: string;
}

export interface Project {
  id: string;
  codeId: string;
  clientName: string;
  companyName: string;
  serviceType: ServiceType;
  description: string;
  url: string;
  createdAt: string;
  approved: boolean;
  featured: boolean;
}

export interface ApiKey {
  id: string;
  label: string;
  prefix: string;
  secret: string;
  scope: "catalog:read" | "showcase:read";
  createdAt: string;
  revoked: boolean;
}

export interface ChatMessage {
  id: string;
  sender: "client" | "admin";
  name: string;
  text: string;
  createdAt: string;
}

export interface CompanySettings {
  companyName: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  instagram: string;
  logoUrl: string;
}

export interface PlatformState {
  version: 1;
  codes: AccessCode[];
  projects: Project[];
  apiKeys: ApiKey[];
  messages: ChatMessage[];
  settings: CompanySettings;
}

export const initialState: PlatformState = {
  version: 1,
  codes: [],
  projects: [],
  apiKeys: [],
  messages: [],
  settings: {
    companyName: "Zent",
    heroTitle: "Build what moves you.",
    heroSubtitle: "Software and AI for the ambition behind your next big thing.",
    announcement: "A new generation of digital products starts here.",
    phone: "",
    whatsapp: "",
    telegram: "",
    facebook: "",
    instagram: "",
    logoUrl: "",
  },
};
