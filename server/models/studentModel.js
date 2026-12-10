import pool from "../database.js";

export async function getAllStudenti() {
  const result = await pool.query("SELECT * FROM studenti ORDER BY id");

  return result.rows;
}

export async function getStudenteById(id) {
  const result = await pool.query("SELECT * FROM studenti WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    throw new Error(`Studente con ID ${id} non trovato`);
  }
  return result.rows[0];
}

export async function getStudenteByEmail(email) {
  const result = await pool.query("SELECT * FROM studenti WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function getStudentiOrdinatiPerEta() {
  const result = await pool.query("SELECT * FROM studenti ORDER BY eta ASC");
  return result.rows;
}

export async function getStudentiMaggiorenni() {
  const result = await pool.query("SELECT * FROM studenti WHERE eta >=18");
  return result.rows;
}

export async function createStudente(nome, cognome, email, eta) {
  const result = await pool.query(
    `INSERT INTO studenti (nome, cognome, email, eta)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
    [nome, cognome, email, eta],
  );

  return result.rows[0];
}

export async function updateEtaStudente(id, eta) {
  const result = await pool.query(
    `UPDATE studenti
         SET eta = $1
         WHERE id = $2
         RETURNING *`,
    [eta, id],
  );

  return result.rows[0];
}

export async function deleteStudente(id) {
  const result = await pool.query(
    `DELETE FROM studenti
         WHERE id = $1
         RETURNING *`,
    [id],
  );

  return result.rows[0];
}
