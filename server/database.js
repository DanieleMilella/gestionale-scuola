import pg from "pg";

const { Pool } = pg;

const isLocalhost =
  !process.env.DATABASE_URL &&
  (!process.env.DB_HOST ||
    process.env.DB_HOST === "localhost" ||
    process.env.DB_HOST === "127.0.0.1");

const useSsl =
  process.env.DB_SSL === "true" ||
  (!isLocalhost && process.env.DB_SSL !== "false");

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  console.error("Errore imprevisto sul pool PostgreSQL:", err);
});

export default pool;
