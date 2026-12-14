import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import {
  createUtenteApi,
  deleteUtenteApi,
  fetchUtentiApi,
} from "../services/studentApi";
import type { RuoloCreabile, Utente } from "../types/auth";

interface UsersModalProps {
  open: boolean;
  currentUser: Utente;
  onClose: () => void;
}

export function UsersModal({ open, currentUser, onClose }: UsersModalProps) {
  const [utenti, setUtenti] = useState<Utente[]>([]);
  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [esito, setEsito] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ruolo, setRuolo] = useState<RuoloCreabile>("user");
  const [submitting, setSubmitting] = useState(false);

  const canCreateAdmin = currentUser.ruolo === "superadmin";

  const caricaUtenti = useCallback(async () => {
    try {
      setLoading(true);
      setErrore(null);
      const lista = await fetchUtentiApi();
      setUtenti(lista);
    } catch (err) {
      setErrore(
        err instanceof Error ? err.message : "Errore nel caricamento utenti",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (!canCreateAdmin && ruolo === "admin") {
      setRuolo("user");
    }
    setEsito(null);
    caricaUtenti();
  }, [open, canCreateAdmin, ruolo, caricaUtenti]);

  if (!open) return null;

  async function handleCreateUser(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);
    setEsito(null);

    if (!nome.trim() || !cognome.trim() || !email.trim() || !password) {
      setErrore("Compila nome, cognome, email e password.");
      return;
    }

    try {
      setSubmitting(true);
      await createUtenteApi({
        nome: nome.trim(),
        cognome: cognome.trim(),
        email: email.trim(),
        password,
        ruolo: canCreateAdmin ? ruolo : "user",
      });
      setNome("");
      setCognome("");
      setEmail("");
      setPassword("");
      setEsito("Nuovo utente creato con successo.");
      await caricaUtenti();
    } catch (err) {
      setErrore(
        err instanceof Error ? err.message : "Errore nella creazione utente",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteUser(utente: Utente) {
    const conferma = window.confirm(
      `Vuoi eliminare l'utente ${utente.nome} ${utente.cognome} (${utente.email})?`,
    );
    if (!conferma) return;

    try {
      setErrore(null);
      setEsito(null);
      await deleteUtenteApi(utente.id);
      setEsito("Utente eliminato.");
      await caricaUtenti();
    } catch (err) {
      setErrore(
        err instanceof Error ? err.message : "Errore nell'eliminazione utente",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Gestione Utenti
            </h3>
            <p className="text-xs text-slate-500">
              Ruolo attuale: <strong className="uppercase">{currentUser.ruolo}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {errore && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errore}
          </div>
        )}

        {esito && (
          <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {esito}
          </div>
        )}

        <form
          onSubmit={handleCreateUser}
          className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          <h4 className="mb-3 text-sm font-semibold text-slate-800">
            Crea nuovo utente
          </h4>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Nome
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Marco"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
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
                placeholder="Verdi"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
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
                placeholder="marco@gestionale.it"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Password (min. 8 caratteri)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Ruolo
              </label>
              <select
                value={canCreateAdmin ? ruolo : "user"}
                onChange={(e) => setRuolo(e.target.value as RuoloCreabile)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value="user">user (solo CRUD studenti)</option>
                {canCreateAdmin && (
                  <option value="admin">
                    admin (CRUD studenti + gestione utenti)
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Creazione..." : "Crea utente"}
            </button>
          </div>
        </form>

        <h4 className="mb-2 text-sm font-semibold text-slate-800">
          Utenti registrati
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Nome</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Ruolo</th>
                <th className="py-2 text-right">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-500">
                    Caricamento utenti...
                  </td>
                </tr>
              ) : (
                utenti.map((u) => {
                  const puoEliminare =
                    u.id !== currentUser.id && u.ruolo !== "superadmin";
                  return (
                    <tr key={u.id}>
                      <td className="py-2 pr-3 font-medium text-slate-800">
                        {u.nome} {u.cognome}
                      </td>
                      <td className="py-2 pr-3 text-slate-600">{u.email}</td>
                      <td className="py-2 pr-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {u.ruolo}
                        </span>
                      </td>
                      <td className="py-2 text-right">
                        {puoEliminare ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                          >
                            Elimina
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}