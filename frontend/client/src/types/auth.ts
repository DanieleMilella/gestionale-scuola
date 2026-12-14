export type RuoloUtente = "superadmin" | "admin" | "user";

export type RuoloCreabile = "admin" | "user";

export interface Utente {
  id: number;
  nome: string;
  cognome: string;
  email: string;
  ruolo: RuoloUtente;
  created_at?: string;
}

export interface LoginResponse {
  token: string;
  utente: Utente;
}

export interface NuovoUtenteInput {
  nome: string;
  cognome: string;
  email: string;
  password: string;
  ruolo: RuoloCreabile;
}
