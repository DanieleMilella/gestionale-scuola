export interface Studente {
  id: number;
  nome: string;
  cognome: string;
  email: string;
  eta: number;
}

export interface StudenteInput {
  nome: string;
  cognome: string;
  email: string;
  eta: number;
}

export type OrdineEta = "default" | "asc" | "desc";
