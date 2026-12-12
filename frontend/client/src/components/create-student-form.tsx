import { useState, type SubmitEvent } from "react";
import type { StudenteInput } from "../types/student";

interface StudentFormProps {
  onCreate: (payload: StudenteInput) => Promise<void>;
}

export function CreateStudentForm({ onCreate }: StudentFormProps) {
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [eta, setEta] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [erroreLocale, setErroreLocale] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroreLocale(null);

    const etaNumero = Number(eta);
    if (
      !nome.trim() ||
      !cognome.trim() ||
      !email.trim() ||
      Number.isNaN(etaNumero)
    ) {
      setErroreLocale("Compila nome, cognome, email ed età valida.");
      return;
    }

    try {
      setSubmitting(true);
      await onCreate({
        nome: nome.trim(),
        cognome: cognome.trim(),
        email: email.trim(),
        eta: etaNumero,
      });
      setNome("");
      setCognome("");
      setEmail("");
      setEta("");
    } catch (err) {
      setErroreLocale(
        err instanceof Error ? err.message : "Errore durante il salvataggio",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-slate-800">
        Nuovo studente
      </h2>

      {erroreLocale && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {erroreLocale}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Nome
          </label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Es. Giulia"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Cognome
          </label>
          <input
            type="text"
            value={cognome}
            onChange={(e) => setCognome(e.target.value)}
            placeholder="Es. Bianchi"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="giulia@esempio.it"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Età
          </label>
          <input
            type="number"
            min={0}
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            placeholder="21"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Salvataggio..." : "Aggiungi studente"}
        </button>
      </div>
    </form>
  );
}