import type { Question, Room } from "./types";

const TOKEN_KEY = "livequ_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `エラーが発生しました (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  // --- auth ---
  login: (username: string, password: string) =>
    request<{ token: string }>("/auth/login", {
      method: "POST",
      body: { username, password },
    }),

  // --- rooms (admin) ---
  listRooms: () => request<{ rooms: Room[] }>("/rooms", { auth: true }),
  createRoom: (name: string) =>
    request<{ room: Room }>("/rooms", { method: "POST", body: { name }, auth: true }),
  deleteRoom: (slug: string) =>
    request<{ ok: true }>(`/rooms/${slug}`, { method: "DELETE", auth: true }),

  // --- questions ---
  listQuestions: (slug: string, asAdmin = false) =>
    request<{ questions: Question[] }>(`/rooms/${slug}/questions`, { auth: asAdmin }),
  postQuestion: (slug: string, content: string) =>
    request<{ question: Question }>(`/rooms/${slug}/questions`, {
      method: "POST",
      body: { content },
    }),
  likeQuestion: (id: number) =>
    request<{ question: Question }>(`/questions/${id}/like`, { method: "PATCH" }),
  setArchived: (id: number, archived: boolean) =>
    request<{ question: Question }>(`/questions/${id}/archive`, {
      method: "PATCH",
      body: { archived },
      auth: true,
    }),
};
