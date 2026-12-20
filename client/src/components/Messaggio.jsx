import { formattaData } from "../utils/date.js";

export function Messaggio({ autore, testo, createdAt }) {
  const daTars = autore === "tars";

  return (
    <li className={daTars ? "messaggio" : "messaggio mio"}>
      <span className="tenue">
        {daTars ? "TARS" : "Tu"}
        {createdAt && ` · ${formattaData(createdAt)}`}
      </span>
      <p>{testo}</p>
    </li>
  );
}
