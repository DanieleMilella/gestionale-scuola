import type { OrdineEta, Studente, StudenteInput } from "../types/student";
import type { LoginResponse, NuovoUtenteInput, Utente } from "../types/auth";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

let authToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function setOnUnauthorized(cb: (() => void) | null): void {
  onUnauthorizedCallback = cb;
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {
    ...(extra as Record<string, string> | undefined),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);

  if (res.status === 401 && onUnauthorizedCallback) {
    onUnauthorizedCallback();
  }

  if (!res.ok) {
    const messaggio =
      data && typeof data === "object" && "errore" in data
        ? String(data.errore)
        : `Errore HTTP ${res.status}`;
    throw new Error(messaggio);
  }

  return data as T;
}

// Auth

export function loginApi(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return fetch(`${VITE_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }).then((res) => handleResponse<LoginResponse>(res));
}

export function fetchCurrentUserApi(): Promise<{ utente: Utente }> {
  return fetch(`${VITE_BASE_URL}/auth/me`, {
    headers: authHeaders(),
  }).then((res) => handleResponse<{ utente: Utente }>(res));
}

// Gestione Utenti (superadmin / admin)

export function fetchUtentiApi(): Promise<Utente[]> {
  return fetch(`${VITE_BASE_URL}/auth/utenti`, {
    headers: authHeaders(),
  }).then((res) => handleResponse<Utente[]>(res));
}

export function createUtenteApi(payload: NuovoUtenteInput): Promise<Utente> {
  return fetch(`${VITE_BASE_URL}/auth/utenti`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Utente>(res));
}

export function deleteUtenteApi(id: number): Promise<void> {
  return fetch(`${VITE_BASE_URL}/auth/utenti/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then((res) => handleResponse<unknown>(res).then(() => undefined));
}

// Studenti

export function fetchStudenti(
  ordine: OrdineEta = "default",
): Promise<Studente[]> {
  const url =
    ordine === "asc"
      ? `${VITE_BASE_URL}/studenti/lista/eta-crescente`
      : ordine === "desc"
        ? `${VITE_BASE_URL}/studenti/lista/eta-decrescente`
        : `${VITE_BASE_URL}/studenti`;

  return fetch(url, {
    headers: authHeaders(),
  }).then((res) => handleResponse<Studente[]>(res));
}

export function fetchStudenteById(id: number): Promise<Studente> {
  return fetch(`${VITE_BASE_URL}/studenti/${id}`, {
    headers: authHeaders(),
  }).then((res) => handleResponse<Studente>(res));
}

export function fetchStudenteByEmail(email: string): Promise<Studente> {
  return fetch(
    `${VITE_BASE_URL}/studenti/email/${encodeURIComponent(email.trim())}`,
    {
      headers: authHeaders(),
    },
  ).then((res) => handleResponse<Studente>(res));
}

export function createStudenteApi(payload: StudenteInput): Promise<Studente> {
  return fetch(`${VITE_BASE_URL}/studenti`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Studente>(res));
}

export async function updateStudenteApi(
  id: number,
  payload: StudenteInput,
): Promise<Studente> {
  const res = await fetch(`${VITE_BASE_URL}/studenti/${id}`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });

  const data = await handleResponse<{ messaggio: string; studente: Studente }>(
    res,
  );
  return data.studente;
}

export function deleteStudenteApi(id: number): Promise<void> {
  return fetch(`${VITE_BASE_URL}/studenti/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then((res) => handleResponse<unknown>(res).then(() => undefined));
}
