export class ErroreApp extends Error {
  constructor(stato, messaggio) {
    super(messaggio);
    this.name = "ErroreApp";
    this.stato = stato;
  }
}
