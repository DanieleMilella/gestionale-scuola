import type { OrdineEta, Studente, StudenteInput } from "../types/student";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const messaggio =
      data && typeof data === "object" && "errore" in data
        ? String(data.errore)
        : `Errore HTTP ${res.status}`;
    throw new Error(messaggio);
  }

  return data as T;
}

export function fetchStudenti(
  ordine: OrdineEta = "default",
): Promise<Studente[]> {
  const url =
    ordine === "asc"
      ? `${VITE_BASE_URL}/studenti/lista/eta-crescente`
      : ordine === "desc"
        ? `${VITE_BASE_URL}/studenti/lista/eta-decrescente`
        : `${VITE_BASE_URL}/studenti`;

  return fetch(url).then((res) => handleResponse<Studente[]>(res));
}

export function fetchStudenteById(id: number): Promise<Studente> {
  return fetch(`${VITE_BASE_URL}/studenti/${id}`).then((res) =>
    handleResponse<Studente>(res),
  );
}

export function fetchStudenteByEmail(email: string): Promise<Studente> {
  return fetch(
    `${VITE_BASE_URL}/studenti/email/${encodeURIComponent(email.trim())}`,
  ).then((res) => handleResponse<Studente>(res));
}

export function createStudenteApi(payload: StudenteInput): Promise<Studente> {
  return fetch(`${VITE_BASE_URL}/studenti`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Studente>(res));
}

export async function updateStudenteApi(
  id: number,
  payload: StudenteInput,
): Promise<Studente> {
  const res = await fetch(`${VITE_BASE_URL}/studenti/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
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
  }).then((res) => handleResponse<unknown>(res).then(() => undefined));
}
