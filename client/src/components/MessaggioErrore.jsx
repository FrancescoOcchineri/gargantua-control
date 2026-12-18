export function MessaggioErrore({ errore }) {
  if (!errore) return null;

  return (
    <div className="errore" role="alert">
      <p>{errore.message}</p>
      {errore.dettagli?.length > 0 && (
        <ul>
          {errore.dettagli.map((d) => (
            <li key={`${d.campo}-${d.messaggio}`}>
              {d.campo}: {d.messaggio}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
