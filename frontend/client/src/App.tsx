import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { EditStudentModal } from "./components/edit-student-modal";
import { LoginForm } from "./components/login-form";
import { CreateStudentForm } from "./components/create-student-form";
import { UsersModal } from "./components/users-modal";
import {
  createStudenteApi,
  deleteStudenteApi,
  fetchCurrentUserApi,
  fetchStudenteByEmail,
  fetchStudenteById,
  fetchStudenti,
  loginApi,
  setAuthToken,
  setOnUnauthorized,
  updateStudenteApi,
} from "./services/studentApi";
import type { Utente } from "./types/auth";
import type { OrdineEta, Studente, StudenteInput } from "./types/student";

const TOKEN_STORAGE_KEY = "gestionale_jwt";

export function App() {
  const [currentUser, setCurrentUser] = useState<Utente | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [usersModalOpen, setUsersModalOpen] = useState(false);

  const [studenti, setStudenti] = useState<Studente[]>([]);
  const [ordine, setOrdine] = useState<OrdineEta>("default");
  const [ricerca, setRicerca] = useState("");
  const [ricercaAttiva, setRicercaAttiva] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [messaggio, setMessaggio] = useState<string | null>(null);
  const [studenteInModifica, setStudenteInModifica] = useState<Studente | null>(
    null,
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setAuthToken(null);
    setCurrentUser(null);
    setUsersModalOpen(false);
    setStudenti([]);
    setMessaggio(null);
    setErrore(null);
  }, []);

  useEffect(() => {
    setOnUnauthorized(handleLogout);
    return () => setOnUnauthorized(null);
  }, [handleLogout]);

  // Ripristino sessione al caricamento della pagina
  useEffect(() => {
    async function checkSession() {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!savedToken) {
        setAuthChecking(false);
        return;
      }

      try {
        setAuthToken(savedToken);
        const { utente } = await fetchCurrentUserApi();
        setCurrentUser(utente);
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setAuthToken(null);
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    }

    checkSession();
  }, []);

  const caricaLista = useCallback(async (ordineSelezionato: OrdineEta) => {
    try {
      setLoading(true);
      setErrore(null);
      setRicercaAttiva(false);
      const dati = await fetchStudenti(ordineSelezionato);
      setStudenti(dati);
    } catch (err) {
      setErrore(
        err instanceof Error ? err.message : "Errore nel caricamento studenti",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      caricaLista(ordine);
    }
  }, [currentUser, ordine, caricaLista]);

  async function handleLogin(email: string, password: string) {
    const { token, utente } = await loginApi(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setAuthToken(token);
    setCurrentUser(utente);
    setMessaggio(null);
    setErrore(null);
  }

  async function handleRicerca(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessaggio(null);
    const valore = ricerca.trim();

    if (!valore) {
      await caricaLista(ordine);
      return;
    }

    try {
      setLoading(true);
      setErrore(null);

      let trovato: Studente;
      if (/^\d+$/.test(valore)) {
        trovato = await fetchStudenteById(Number(valore));
      } else if (valore.includes("@")) {
        trovato = await fetchStudenteByEmail(valore);
      } else {
        throw new Error(
          "Inserisci un ID numerico (es. 1) oppure un'email completa (es. nome@dominio.it).",
        );
      }

      setStudenti([trovato]);
      setRicercaAttiva(true);
    } catch (err) {
      setStudenti([]);
      setRicercaAttiva(true);
      setErrore(err instanceof Error ? err.message : "Studente non trovato");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetRicerca() {
    setRicerca("");
    setMessaggio(null);
    await caricaLista(ordine);
  }

  async function handleCreate(payload: StudenteInput) {
    setMessaggio(null);
    await createStudenteApi(payload);
    setMessaggio("Studente creato con successo.");
    await caricaLista(ordine);
  }

  async function handleUpdate(id: number, payload: StudenteInput) {
    setMessaggio(null);
    await updateStudenteApi(id, payload);
    setMessaggio("Studente aggiornato con successo.");
    if (ricercaAttiva && ricerca.trim()) {
      const aggiornato = await fetchStudenteById(id);
      setStudenti([aggiornato]);
    } else {
      await caricaLista(ordine);
    }
  }

  async function handleDelete(studente: Studente) {
    const conferma = window.confirm(
      `Vuoi davvero eliminare ${studente.nome} ${studente.cognome}?`,
    );
    if (!conferma) return;

    try {
      setMessaggio(null);
      setErrore(null);
      await deleteStudenteApi(studente.id);
      setMessaggio("Studente eliminato con successo.");
      await caricaLista(ordine);
    } catch (err) {
      setErrore(
        err instanceof Error ? err.message : "Errore durante l'eliminazione",
      );
    }
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
        Verifica sessione in corso...
      </div>
    );
  }

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} />;
  }

  const puoGestireUtenti =
    currentUser.ruolo === "superadmin" || currentUser.ruolo === "admin";

  return (
    <div className="min-h-screen bg-slate-100 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6 px-4">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Gestionale Studenti
            </h1>
            <p className="text-sm text-slate-600">
              Connesso come <strong>{currentUser.nome} {currentUser.cognome}</strong>{" "}
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-xs font-medium uppercase text-slate-800">
                {currentUser.ruolo}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {puoGestireUtenti && (
              <button
                type="button"
                onClick={() => setUsersModalOpen(true)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
              >
                Gestisci utenti
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Esci
            </button>
          </div>
        </header>

        <CreateStudentForm onCreate={handleCreate} />

        {/* Barra ricerca e ordinamento */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <form
              onSubmit={handleRicerca}
              className="flex flex-1 flex-col gap-2 sm:flex-row"
            >
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Cerca per ID o email
                </label>
                <input
                  type="text"
                  value={ricerca}
                  onChange={(e) => setRicerca(e.target.value)}
                  placeholder="Es. 1 oppure saverio@gmail.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
                >
                  Cerca
                </button>
                {(ricercaAttiva || ricerca) && (
                  <button
                    type="button"
                    onClick={handleResetRicerca}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>

            <div className="w-full sm:w-56">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Ordina per età
              </label>
              <select
                value={ordine}
                disabled={ricercaAttiva}
                onChange={(e) => setOrdine(e.target.value as OrdineEta)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
              >
                <option value="default">Ordine predefinito (ID)</option>
                <option value="asc">Età crescente</option>
                <option value="desc">Età decrescente</option>
              </select>
            </div>
          </div>

          {messaggio && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
              {messaggio}
            </div>
          )}

          {errore && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
              {errore}
            </div>
          )}

          {/* Tabella */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">ID</th>
                  <th className="py-3 pr-4">Nome</th>
                  <th className="py-3 pr-4">Cognome</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Età</th>
                  <th className="py-3 text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-slate-500"
                    >
                      Caricamento in corso...
                    </td>
                  </tr>
                ) : studenti.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-slate-500"
                    >
                      Nessuno studente trovato.
                    </td>
                  </tr>
                ) : (
                  studenti.map((studente) => (
                    <tr key={studente.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono text-xs text-slate-500">
                        {studente.id}
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800">
                        {studente.nome}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {studente.cognome}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {studente.email}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {studente.eta}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => setStudenteInModifica(studente)}
                            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Modifica
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(studente)}
                            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                          >
                            Elimina
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <EditStudentModal
        studente={studenteInModifica}
        onClose={() => setStudenteInModifica(null)}
        onSave={handleUpdate}
      />

      {puoGestireUtenti && (
        <UsersModal
          open={usersModalOpen}
          currentUser={currentUser}
          onClose={() => setUsersModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;