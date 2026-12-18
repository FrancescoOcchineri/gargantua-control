import { useEffect, useRef, useState } from "react";

const ATTESA_MS = 400;

export function CampoRitardato({ valore, alCambio, ...attributi }) {
  const [bozza, setBozza] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function gestisciCambio(evento) {
    const nuovo = evento.target.value;
    setBozza(nuovo);

    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      await alCambio(nuovo);
      setBozza((attuale) => (attuale === nuovo ? null : attuale));
    }, ATTESA_MS);
  }

  return (
    <input {...attributi} value={bozza ?? valore} onChange={gestisciCambio} />
  );
}
