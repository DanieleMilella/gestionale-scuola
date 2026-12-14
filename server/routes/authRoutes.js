import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import {
  createUtente,
  deleteUtente,
  getAllUtenti,
  getUtenteByEmailWithHash,
  getUtenteById,
  isRuoloValido,
} from "../models/userModel.js";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const router = Router();

function firmaToken(utente) {
  const secret = process.env.JWT_SECRET_KEY;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  return jwt.sign(
    {
      sub: utente.id,
      email: utente.email,
      ruolo: utente.ruolo,
    },
    secret,
    { expiresIn },
  );
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        errore: "Email e password sono obbligatorie",
      });
    }

    const utente = await getUtenteByEmailWithHash(String(email).trim());
    if (!utente) {
      return res.status(401).json({
        errore: "Credenziali non valide",
      });
    }

    const passwordCorretta = await bcrypt.compare(
      String(password),
      utente.password_hash,
    );
    if (!passwordCorretta) {
      return res.status(401).json({
        errore: "Credenziali non valide",
      });
    }

    const utentePubblico = {
      id: utente.id,
      nome: utente.nome,
      cognome: utente.cognome,
      email: utente.email,
      ruolo: utente.ruolo,
    };

    const token = firmaToken(utentePubblico);

    return res.status(200).json({
      token,
      utente: utentePubblico,
    });
  } catch (error) {
    console.error("Errore durante il login:", error);
    return res.status(500).json({
      errore: "Errore interno durante il login",
    });
  }
});

router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({ utente: req.user });
});

router.get(
  "/utenti",
  requireAuth,
  requireRole("superadmin", "admin"),
  async (req, res) => {
    try {
      const utenti = await getAllUtenti();
      return res.status(200).json(utenti);
    } catch (error) {
      console.error("Errore nel recupero utenti:", error);
      return res.status(500).json({
        errore: "Errore durante il recupero degli utenti",
      });
    }
  },
);

router.post(
  "/utenti",
  requireAuth,
  requireRole("superadmin", "admin"),
  async (req, res) => {
    try {
      const { nome, cognome, email, password, ruolo } = req.body;

      if (!nome || !cognome || !email || !password || !ruolo) {
        return res.status(400).json({
          errore: "Nome, cognome, email, password e ruolo sono obbligatori",
        });
      }

      if (!isRuoloValido(ruolo) || ruolo === "superadmin") {
        return res.status(400).json({
          errore: "Il ruolo può essere solo 'admin' oppure 'user'",
        });
      }

      if (req.user.ruolo === "admin" && ruolo === "admin") {
        return res.status(403).json({
          errore: "Solo un superadmin può creare un utente con ruolo admin",
        });
      }

      if (String(password).length < 8) {
        return res.status(400).json({
          errore: "La password deve contenere almeno 8 caratteri",
        });
      }

      const emailPulita = String(email).trim().toLowerCase();
      const esistente = await getUtenteByEmailWithHash(emailPulita);
      if (esistente) {
        return res.status(409).json({
          errore: "Esiste già un utente con questa email",
        });
      }

      const passwordHash = await bcrypt.hash(String(password), 10);
      const nuovoUtente = await createUtente({
        nome: String(nome).trim(),
        cognome: String(cognome).trim(),
        email: emailPulita,
        passwordHash,
        ruolo,
      });

      return res.status(201).json(nuovoUtente);
    } catch (error) {
      console.error("Errore nella creazione utente:", error);
      if (error.code === "23505") {
        return res.status(409).json({
          errore: "Esiste già un utente con questa email",
        });
      }
      return res.status(500).json({
        errore: "Errore interno durante la creazione dell'utente",
      });
    }
  },
);

router.delete(
  "/utenti/:id",
  requireAuth,
  requireRole("superadmin", "admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ errore: "ID utente non valido" });
      }

      if (id === req.user.id) {
        return res.status(400).json({
          errore: "Non puoi eliminare il tuo stesso account",
        });
      }

      const target = await getUtenteById(id);
      if (!target) {
        return res.status(404).json({ errore: "Utente non trovato" });
      }

      if (target.ruolo === "superadmin") {
        return res.status(403).json({
          errore: "Non è consentito eliminare un superadmin",
        });
      }

      await deleteUtente(id);
      return res
        .status(200)
        .json({ messaggio: "Utente eliminato con successo" });
    } catch (error) {
      console.error("Errore nell'eliminazione utente:", error);
      return res.status(500).json({
        errore: "Errore interno durante l'eliminazione dell'utente",
      });
    }
  },
);

export default router;
