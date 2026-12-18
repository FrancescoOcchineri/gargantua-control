import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext.js";

const VOCI = [
  { percorso: "/luci", testo: "Luci" },
  { percorso: "/scene", testo: "Scene" },
  { percorso: "/programmazioni", testo: "Programmazioni" },
  { percorso: "/chat", testo: "Chat" },
  { percorso: "/attivita", testo: "Attività" },
];

export function Layout() {
  const { utente, esci } = useAuth();

  return (
    <>
      <header className="barra">
        <Link to="/" className="marchio">
          gargantua-control
        </Link>

        <nav aria-label="Principale">
          {VOCI.map((voce) => (
            <NavLink key={voce.percorso} to={voce.percorso}>
              {voce.testo}
            </NavLink>
          ))}
        </nav>

        <div className="utente">
          <span>{utente.username}</span>
          <button type="button" onClick={esci}>
            Esci
          </button>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}
