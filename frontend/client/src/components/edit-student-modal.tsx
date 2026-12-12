import { useEffect, useState, type SubmitEvent } from "react";
import type { Studente, StudenteInput } from "../types/student";

interface EditStudentModalProps {
  studente: Studente | null;
  onClose: () => void;
  onSave: (id: number, payload: StudenteInput) => Promise<void>;
}

export function EditStudentModal({
  studente,
  onClose,
  onSave,
}: EditStudentModalProps) {
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [eta, setEta] = useState("");
  const [saving, setSaving] = useState(false);
  const [erroreLocale, setErroreLocale] = useState<string | null>(null);

  useEffect(() => {
    if (studente) {
      setNome(studente.nome);
      setCognome(studente.cognome);
      setEmail(studente.email);
      setEta(String(studente.eta));
      setErroreLocale(null);
    }
  }, [studente]);

  if (!studente) return null;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!studente) return;
    setErroreLocale(null);

    const etaNumero = Number(eta);
    if (
      !nome.trim() ||
      !cognome.trim() ||
      !email.trim() ||
      Number.isNaN(etaNumero)
    ) {
      setErroreLocale("Tutti i campi sono obbligatori.");
      return;
    }

    try {
      setSaving(true);
      await onSave(studente.id, {
        nome: nome.trim(),
        cognome: cognome.trim(),
        email: email.trim(),
        eta: etaNumero,
      });
      onClose();
    } catch (err) {
      setErroreLocale(
        err instanceof Error ? err.message : "Errore durante l'aggiornamento",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800">
            Modifica studente #{studente.id}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {erroreLocale && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {erroreLocale}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Nome
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Salvataggio..." : "Salva modifiche"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}