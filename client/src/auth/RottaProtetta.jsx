import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext.js";

export function RottaProtetta() {
  const { utente, caricamento, errore } = useAuth();
  const posizione = useLocation();

  if (caricamento) return <main>Caricamento…</main>;

  if (errore) {
    return (
      <main>
        <p role="alert">{errore}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Riprova
        </button>
      </main>
    );
  }

  if (!utente) {
    return <Navigate to="/login" replace state={{ da: posizione.pathname }} />;
  }

  return <Outlet />;
}
