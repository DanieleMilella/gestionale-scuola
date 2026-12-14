import jwt from "jsonwebtoken";
import { getUtenteById } from "../models/userModel.js";

const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;

export async function requireAuth(req, res, next) {
  try {
    if (!JWT_SECRET_KEY) {
      return res.status(500).json({
        errore: "Configurazione jwt secret mancante sul server",
      });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        errore: "Token di autenticazione mancante o non valido",
      });
    }

    const token = authHeader.slice(7).trim();
    const payload = jwt.verify(token, JWT_SECRET_KEY);

    const utente = await getUtenteById(payload.sub);
    if (!utente) {
      return res.status(401).json({
        errore: "Utente non più valido o rimosso",
      });
    }

    req.user = {
      id: utente.id,
      nome: utente.nome,
      cognome: utente.cognome,
      email: utente.email,
      ruolo: utente.ruolo,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ errore: "Sessione scaduta, effettua di nuovo il login" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ errore: "Token JWT non valido" });
    }

    console.error("Errore in requireAuth:", error);
    return res.status(500).json({
      errore: "Errore interno durante la verifica del token",
    });
  }
}

export function requireRole(...ruoliAmmessi) {
  return (req, res, next) => {
    if (!req.user || !ruoliAmmessi.includes(req.user.ruolo)) {
      return res.status(403).json({
        errore: "Non hai i permessi necessari per questa operazione",
      });
    }
    next();
  };
}
