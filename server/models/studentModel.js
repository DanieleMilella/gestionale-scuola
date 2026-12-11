import pool from "../database.js";

export async function getAllStudenti() {
  const result = await pool.query("SELECT * FROM studenti ORDER BY id");
  return result.rows;
}

export async function getStudenteById(id) {
  const result = await pool.query("SELECT * FROM studenti WHERE id = $1", [id]);
  return result.rows[0];
}

export async function getStudenteByEmail(email) {
  const result = await pool.query("SELECT * FROM studenti WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function getStudentiOrdinatiPerEtaCrescente() {
  const result = await pool.query("SELECT * FROM studenti ORDER BY eta ASC");
  return result.rows;
}

export async function getStudentiOrdinatiPerEtaDecrescente() {
  const result = await pool.query("SELECT * FROM studenti ORDER BY eta DESC");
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

export async function updateStudente(id, nome, cognome, email, eta) {
  const result = await pool.query(
    `UPDATE studenti
         SET nome = $1, cognome = $2, email = $3, eta = $4
         WHERE id = $5
         RETURNING *`,
    [nome, cognome, email, eta, id],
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
