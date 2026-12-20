const formato = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "short",
  timeStyle: "short",
});

export const formattaData = (data) => formato.format(new Date(data));
