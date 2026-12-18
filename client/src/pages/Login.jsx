import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext.js";

export default function Login() {
  const { utente, accedi } = useAuth();
  const posizione = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState(null);
  const [invio, setInvio] = useState(false);

  if (utente) return <Navigate to={posizione.state?.da ?? "/"} replace />;

  async function gestisciInvio(evento) {
    evento.preventDefault();
    setErrore(null);
    setInvio(true);

    try {
      await accedi(username, password);
    } catch (e) {
      setErrore(e.message);
      setPassword("");
    } finally {
      setInvio(false);
    }
  }

  return (
    <main className="login">
      <h1>gargantua-control</h1>

      <form onSubmit={gestisciInvio}>
        <label>
          Nome utente
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {errore && (
          <p className="errore" role="alert">
            {errore}
          </p>
        )}

        <button type="submit" disabled={invio}>
          {invio ? "Accesso in corso…" : "Accedi"}
        </button>
      </form>
    </main>
  );
}
