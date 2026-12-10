import express from "express";
import { getAllStudenti, createStudente } from "./models/studentModel.js";

const app = express();
const PORT = 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Ciao, il server di Daniele è attivo!");
});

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
app.listen(PORT, () => {
  console.log(`Server in ascolto su http://localhost:${PORT}`);
});
