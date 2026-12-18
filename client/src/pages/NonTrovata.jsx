import { Link } from "react-router";
import { Intestazione } from "../components/Intestazione.jsx";

export default function NonTrovata() {
  return (
    <>
      <Intestazione
        titolo="Pagina non trovata"
        descrizione="Questo indirizzo non porta da nessuna parte."
      />
      <Link to="/">Torna alla home</Link>
    </>
  );
}
