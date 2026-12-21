import { cleanText, randomToken, safeHttpUrl } from "./security";
import {
  initialState,
  type AccessCode,
  type ApiKey,
  type ChatMessage,
  type CompanySettings,
  type PlatformState,
  type Project,
  type ServiceType,
} from "./model";

export const STORAGE_KEY = "zent-platform-state-v1";

function makeId(): string {
  return randomToken(16);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAccessCode(value: unknown): value is AccessCode {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.value === "string" &&
    ["Unused", "Used", "Revoked"].includes(String(value.status)) &&
    typeof value.createdAt === "string" &&
    (value.usedAt === undefined || typeof value.usedAt === "string");
}

function isProject(value: unknown): value is Project {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.codeId === "string" &&
    typeof value.clientName === "string" &&
    typeof value.companyName === "string" &&
    ["Website", "App", "Telegram Bot", "AI", "Other"].includes(String(value.serviceType)) &&
    typeof value.description === "string" &&
    typeof value.url === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.approved === "boolean" &&
    typeof value.featured === "boolean";
}

function isApiKey(value: unknown): value is ApiKey {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.label === "string" &&
    typeof value.prefix === "string" &&
    typeof value.secret === "string" &&
    ["catalog:read", "showcase:read"].includes(String(value.scope)) &&
    typeof value.createdAt === "string" &&
    typeof value.revoked === "boolean";
}

function isChatMessage(value: unknown): value is ChatMessage {
  return isRecord(value) &&
    typeof value.id === "string" &&
    ["client", "admin"].includes(String(value.sender)) &&
    typeof value.name === "string" &&
    typeof value.text === "string" &&
    typeof value.createdAt === "string";
}

function isCompanySettings(value: unknown): value is CompanySettings {
  return isRecord(value) &&
    ["companyName", "heroTitle", "heroSubtitle", "announcement", "phone", "whatsapp", "telegram", "facebook", "instagram", "logoUrl"]
      .every((field) => typeof value[field] === "string");
}

function isPlatformState(value: unknown): value is PlatformState {
  return isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.codes) &&
    value.codes.every(isAccessCode) &&
    new Set(value.codes.map((code) => code.value)).size === value.codes.length &&
    new Set(value.codes.map((code) => code.id)).size === value.codes.length &&
    Array.isArray(value.projects) &&
    value.projects.every(isProject) &&
    Array.isArray(value.apiKeys) &&
    value.apiKeys.every(isApiKey) &&
    Array.isArray(value.messages) &&
    value.messages.every(isChatMessage) &&
    isCompanySettings(value.settings);
}

export function parseState(serialized: string | null): PlatformState {
  if (!serialized) return structuredClone(initialState);
  try {
    const value: unknown = JSON.parse(serialized);
    if (!isPlatformState(value)) {
      throw new Error("Backup format is not supported.");
    }
    return {
      ...value,
      projects: value.projects.map((project) => ({ ...project, url: safeHttpUrl(project.url) })),
      settings: {
        ...value.settings,
        whatsapp: safeHttpUrl(value.settings.whatsapp),
        telegram: safeHttpUrl(value.settings.telegram),
        facebook: safeHttpUrl(value.settings.facebook),
        instagram: safeHttpUrl(value.settings.instagram),
        logoUrl: safeHttpUrl(value.settings.logoUrl),
      },
    };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Could not read platform data.");
  }
}

export function generateCode(state: PlatformState): { state: PlatformState; code: AccessCode } {
  const existing = new Set(state.codes.map((item) => item.value));
  let value = randomToken(18);
  while (existing.has(value)) value = randomToken(18);
  const code: AccessCode = { id: makeId(), value, status: "Unused", createdAt: new Date().toISOString() };
  return { state: { ...state, codes: [code, ...state.codes] }, code };
}

export function revokeCode(state: PlatformState, codeId: string): PlatformState {
  return {
    ...state,
    codes: state.codes.map((code) =>
      code.id === codeId && code.status === "Unused" ? { ...code, status: "Revoked" } : code,
    ),
  };
}

export interface ProjectInput {
  clientName: string;
  companyName: string;
  serviceType: ServiceType;
  description: string;
  url: string;
}

export function redeemCode(state: PlatformState, value: string): { state: PlatformState; code: AccessCode } {
  const code = state.codes.find((item) => item.value === cleanText(value, 200));
  if (!code || code.status !== "Unused") throw new Error("This access code is invalid or already used.");
  const usedCode: AccessCode = { ...code, status: "Used", usedAt: new Date().toISOString() };
  return { state: { ...state, codes: state.codes.map((item) => (item.id === code.id ? usedCode : item)) }, code: usedCode };
}

export function launchProject(
  state: PlatformState,
  codeId: string,
  input: ProjectInput,
): { state: PlatformState; project: Project } {
  const code = state.codes.find((item) => item.id === codeId && item.status === "Used");
  if (!code) throw new Error("Redeem a valid access code before launching a project.");
  if (state.projects.some((project) => project.codeId === codeId)) {
    throw new Error("This access code has already launched a project. Redeem a new code for another service.");
  }
  const clientName = cleanText(input.clientName, 100);
  const companyName = cleanText(input.companyName, 120);
  const description = cleanText(input.description, 500);
  if (!clientName || !companyName || !description) throw new Error("Complete the required project details.");
  const project: Project = {
    id: makeId(),
    codeId,
    clientName,
    companyName,
    serviceType: input.serviceType,
    description,
    url: safeHttpUrl(input.url),
    createdAt: new Date().toISOString(),
    approved: true,
    featured: false,
  };
  return { state: { ...state, projects: [project, ...state.projects] }, project };
}

export function createApiKey(
  state: PlatformState,
  label: string,
  scope: ApiKey["scope"],
): { state: PlatformState; key: ApiKey } {
  const secret = randomToken(32);
  const key: ApiKey = {
    id: makeId(),
    label: cleanText(label, 80) || "New integration",
    prefix: `zent_${secret.slice(0, 8)}`,
    secret: `zent_${secret}`,
    scope,
    createdAt: new Date().toISOString(),
    revoked: false,
  };
  return { state: { ...state, apiKeys: [key, ...state.apiKeys] }, key };
}

export function updateProject(state: PlatformState, id: string, patch: Partial<Project>): PlatformState {
  return {
    ...state,
    projects: state.projects.map((project) =>
      project.id === id
        ? {
            ...project,
            clientName: patch.clientName === undefined ? project.clientName : cleanText(patch.clientName, 100),
            companyName: patch.companyName === undefined ? project.companyName : cleanText(patch.companyName, 120),
            description: patch.description === undefined ? project.description : cleanText(patch.description, 500),
            url: patch.url === undefined ? project.url : safeHttpUrl(patch.url),
            approved: patch.approved ?? project.approved,
            featured: patch.featured ?? project.featured,
          }
        : project,
    ),
  };
}

export function updateSettings(state: PlatformState, patch: Partial<CompanySettings>): PlatformState {
  const textFields = ["companyName", "heroTitle", "heroSubtitle", "announcement"] as const;
  const settings = { ...state.settings };
  for (const field of textFields) {
    const value = patch[field];
    if (value !== undefined) settings[field] = cleanText(value, field === "heroSubtitle" ? 240 : 160);
  }
  if (patch.phone !== undefined) settings.phone = cleanText(patch.phone, 40).replace(/[^\d+().\-\s]/g, "");
  for (const field of ["whatsapp", "telegram", "facebook", "instagram"] as const) {
    if (patch[field] !== undefined) settings[field] = safeHttpUrl(patch[field]);
  }
  if (patch.logoUrl !== undefined) settings.logoUrl = safeHttpUrl(patch.logoUrl);
  return { ...state, settings };
}

export function addMessage(state: PlatformState, text: string, sender: ChatMessage["sender"], name: string): PlatformState {
  const message: ChatMessage = {
    id: makeId(),
    sender,
    name: cleanText(name, 80) || (sender === "admin" ? "Zent team" : "Client"),
    text: cleanText(text, 1000),
    createdAt: new Date().toISOString(),
  };
  if (!message.text) throw new Error("Write a message before sending.");
  return { ...state, messages: [...state.messages, message] };
}
