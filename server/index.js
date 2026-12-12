import express from "express";
import {
  getAllStudenti,
  createStudente,
  deleteStudente,
  updateStudente,
  getStudenteById,
  getStudenteByEmail,
  getStudentiOrdinatiPerEtaCrescente,
  getStudentiOrdinatiPerEtaDecrescente,
} from "./models/studentModel.js";
import cors from "cors";

const CORS_ORIGIN = process.env.CORS_ORIGIN;
const app = express();
const PORT = 3000;
app.use(express.json());
app.use(cors({ origin: CORS_ORIGIN }));

app.get("/", (req, res) => {
  res.send("Ciao, il server di Daniele è attivo!");
});

//get all studenti
app.get("/studenti", async (req, res) => {
  try {
    const studenti = await getAllStudenti();
    res.json(studenti);
  } catch (error) {
    console.error("Errore nel recupero degli studenti:", error);

    res.status(500).json({
      errore: "Errore durante il recupero degli studenti",
    });
  }
});

//get studenti eta crescente
app.get("/studenti/lista/eta-crescente", async (req, res) => {
  try {
    const studenti = await getStudentiOrdinatiPerEtaCrescente();
    res.json(studenti);
  } catch (error) {
    console.error(
      "Errore nel recupero degli studenti ordinati per età:",
      error,
    );
    res.status(500).json({
      errore: "Errore durante il recupero degli studenti ordinati per età",
    });
  }
});

//get studenti eta decrescente
app.get("/studenti/lista/eta-decrescente", async (req, res) => {
  try {
    const studenti = await getStudentiOrdinatiPerEtaDecrescente();
    res.json(studenti);
  } catch (error) {
    console.error(
      "Errore nel recupero degli studenti ordinati per età (decrescente):",
      error,
    );
    res.status(500).json({
      errore:
        "Errore durante il recupero degli studenti ordinati per età (decrescente)",
    });
  }
});

//get studente by id
app.get("/studenti/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const studente = await getStudenteById(id);
    if (!studente) {
      return res.status(404).json({ errore: "Studente non trovato" });
    }
    res.json(studente);
  } catch (error) {
    console.error("Errore nel recupero dello studente:", error);
    res.status(500).json({
      errore: "Errore durante il recupero dello studente",
    });
  }
});

//get studente by email
app.get("/studenti/email/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const studente = await getStudenteByEmail(email);
    if (!studente) {
      return res.status(404).json({ errore: "Studente non trovato" });
    }
    res.json(studente);
  } catch (error) {
    console.error("Errore nel recupero dello studente:", error);
    res.status(500).json({
      errore: "Errore durante il recupero dello studente",
    });
  }
});

//create studente
app.post("/studenti", async (req, res) => {
  try {
    const { nome, cognome, email, eta } = req.body;

    if (!nome || !cognome || !email || !eta || eta === undefined) {
      return res.status(400).json({ errore: "Tutti i campi sono obbligatori" });
    }

    const nuovoStudente = await createStudente(nome, cognome, email, eta);
    res.status(201).json(nuovoStudente);
  } catch (error) {
    console.error("Errore nella creazione dello studente: ", error);
    if (error.code === "23505") {
      res.status(400).json({ errore: "Email già esistente" });
    }
    res.status(500).json({
      errore: "Errore interno del server durante la creazione dello studente",
    });
  }
});

//update studente
app.put("/studenti/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, cognome, email, eta } = req.body;

    if (!nome || !cognome || !email || !eta || eta === undefined) {
      return res.status(400).json({ errore: "Tutti i campi sono obbligatori" });
    }

    const studenteAggiornato = await updateStudente(
      id,
      nome,
      cognome,
      email,
      eta,
    );

    if (!studenteAggiornato) {
      return res.status(404).json({ errore: "Studente non trovato" });
    }

    res.status(200).json({
      messaggio: "Studente aggiornato con successo",
      studente: studenteAggiornato,
    });
  } catch (error) {
    console.error("Errore nell'aggiornamento dello studente: ", error);
    res.status(500).json({
      errore:
        "Errore interno del server durante l'aggiornamento dello studente",
    });
  }
});

//delete studente
app.delete("/studenti/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const studenteEliminato = await deleteStudente(id);

    if (!studenteEliminato) {
      return res.status(404).json({ errore: "Studente non trovato" });
    }

    res.status(200).json({
      messaggio: "Studente eliminato con successo",
      studente: studenteEliminato,
    });
  } catch (error) {
    console.error("Errore nella cancellazione dello studente: ", error);
    res.status(500).json({
      errore:
        "Errore interno del server durante la cancellazione dello studente",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server in ascolto su http://localhost:${PORT}`);
});
