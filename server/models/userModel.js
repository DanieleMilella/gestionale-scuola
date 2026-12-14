import pool from "../database.js";

const RUOLI_VALIDI = ["superadmin", "admin", "user"];

export function isRuoloValido(ruolo) {
  return RUOLI_VALIDI.includes(ruolo);
}

export async function getUtenteByEmailWithHash(email) {
  const result = await pool.query(
    `SELECT id, nome, cognome, email, password_hash, ruolo, created_at
     FROM utenti
     WHERE LOWER(email) = LOWER($1)`,
    [email],
  );
  return result.rows[0];
}

export async function getUtenteById(id) {
  const result = await pool.query(
    `SELECT id, nome, cognome, email, ruolo, created_at
     FROM utenti
     WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function getAllUtenti() {
  const result = await pool.query(
    `SELECT id, nome, cognome, email, ruolo, created_at
     FROM utenti
     ORDER BY id ASC`,
  );
  return result.rows;
}

export async function createUtente({
  nome,
  cognome,
  email,
  passwordHash,
  ruolo,
}) {
  const result = await pool.query(
    `INSERT INTO utenti (nome, cognome, email, password_hash, ruolo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nome, cognome, email, ruolo, created_at`,
    [nome, cognome, email, passwordHash, ruolo],
  );
  return result.rows[0];
}

export async function deleteUtente(id) {
  const result = await pool.query(
    `DELETE FROM utenti
     WHERE id = $1
     RETURNING id, nome, cognome, email, ruolo`,
    [id],
  );
  return result.rows[0];
}
