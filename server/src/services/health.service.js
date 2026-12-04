export function statoServer() {
  return {
    stato: "ok",
    uptimeSecondi: Math.round(process.uptime()),
  };
}
