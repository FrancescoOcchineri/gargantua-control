import { useAuth } from "../auth/AuthContext.js";
import { Intestazione } from "../components/Intestazione.jsx";

export default function Home() {
  const { utente } = useAuth();

  return (
    <Intestazione
      titolo={`Ciao, ${utente.username}`}
      descrizione="Scegli una sezione dal menu."
    />
  );
}
