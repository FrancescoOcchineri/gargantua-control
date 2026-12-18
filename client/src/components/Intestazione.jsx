export function Intestazione({ titolo, descrizione }) {
  return (
    <div className="intestazione">
      <title>{`${titolo} · gargantua-control`}</title>
      <h1>{titolo}</h1>
      {descrizione && <p>{descrizione}</p>}
    </div>
  );
}
