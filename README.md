# gargantua-control

Un'applicazione per gestire casa mia: luci, scene, programmazioni a orario e TARS, il mio assistente domestico.

Il nome viene da _Interstellar_: Gargantua è il buco nero, TARS il robot.

## Perché l'ho fatto

In casa uso già Home Assistant per le luci e un assistente basato su Rasa, che gira su un Raspberry Pi. Volevo un posto solo da cui usarli, con le mie scene, gli orari e uno storico di quello che succede.

È anche il progetto con cui mi alleno su un'applicazione completa, dal database all'interfaccia.

## Cosa fa

**Dal pannello web**

- accendere, spegnere e regolare le luci: luminosità, bianco e colore
- creare scene partendo dallo stato attuale delle luci, attivarle ed eliminarle

**Dalle API**

- tutto quello che fa il pannello
- programmare una scena a un certo orario, nei giorni scelti
- parlare con TARS e rileggere la cronologia
- consultare il registro delle attività

## Com'è fatto

```text
React  ──►  Express  ──►  PostgreSQL
                     ──►  Home Assistant   (luci)
                     ──►  Rasa             (TARS)
```

Il browser parla solo con Express. I token di Home Assistant restano sul server.

**Backend:** Node.js, Express 5, PostgreSQL, Prisma 7, Zod, JWT, Vitest e Supertest

**Frontend:** React 19, Vite, React Router, TanStack Query, CSS

## Alcune scelte

**Uno schema solo per validazione e documentazione.** Gli schemi Zod controllano i dati in ingresso, e dagli stessi schemi viene generata la documentazione OpenAPI. Se cambio un campo o un limite, la documentazione si aggiorna con lui.

**Una scena può riuscire a metà.** Se una lampada è scollegata, le altre si accendono lo stesso. L'API risponde con l'esito di ogni luce e l'interfaccia dice quale non ha funzionato.

**`fetch` invece di axios.** Mi servivano il token, errori uniformi e la gestione della sessione scaduta: sta tutto in un file, `client/src/api/client.js`.

**I cursori non intasano la rete.** Trascinando la luminosità parte una sola richiesta, quando ci si ferma.

**Le programmazioni non partono due volte.** Il server controlla gli orari ogni 30 secondi, quindi nello stesso minuto passa più volte. Prima di attivare la scena segna l'esecuzione sul database con un aggiornamento condizionato: se risulta già eseguita in quel minuto, la salta. Gli orari seguono il fuso italiano, anche se il server lavora in UTC.

**Il registro non blocca i comandi.** Comandi alle luci, scene attivate e messaggi a TARS vengono registrati con origine ed esito. Se la scrittura nel registro fallisce, la luce si accende lo stesso.

## Sicurezza

- **Password** salvate con bcrypt, mai restituite dalle API.
- **Login** limitato a 10 tentativi sbagliati ogni 15 minuti. La risposta è la stessa per password errata e utente inesistente, e anche in quel caso viene confrontato un hash finto, per non rivelare dai tempi quali utenti esistono.
- **Accesso con JWT** a scadenza. A ogni richiesta l'utente viene riletto dal database, quindi disattivarlo o cambiargli ruolo ha effetto subito. Senza token sono raggiungibili solo il login, lo stato del server e la documentazione.
- **Ruoli**: solo un admin può svuotare il registro delle attività.
- **Dati in ingresso** controllati con Zod. I campi non previsti nei comandi e nelle scene vengono rifiutati, e il corpo di una richiesta non può superare i 10 KB.
- **Header HTTP** impostati con Helmet, e CORS aperto solo alle origini configurate.
- **Errori** senza dettagli interni in produzione: quelli imprevisti finiscono nei log del server.
- **Segreti** solo nei file `.env`, esclusi da git. All'avvio la configurazione viene controllata: se manca qualcosa, o la chiave dei JWT è troppo corta, il server non parte.

## Avviarlo in locale

Servono Node.js (io uso la versione 24) e Docker.

1. Copia `.env.example` in `.env`, sia nella cartella principale sia in `server/`, e compila i valori. Utente e password del database devono coincidere nei due file.

2. Avvia il database dalla cartella principale:

   ```bash
   docker compose up -d
   ```

3. Avvia il backend:

   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```

   Il seed crea l'utente admin con le credenziali scritte in `server/.env`.

4. In un altro terminale, avvia il frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

Il pannello è su `http://localhost:5173`, la documentazione delle API su `http://localhost:3000/api/docs`.

Senza Home Assistant e Rasa l'applicazione parte lo stesso: basta un indirizzo valido nel `.env`. Login ed elenco delle scene funzionano, mentre luci e chat mostrano un errore.

## Test

I test sono di integrazione: mandano richieste HTTP vere all'API e usano un database PostgreSQL separato. Solo Home Assistant è simulato, così posso provare anche i guasti. Coprono tra l'altro:

- login, token scaduti, utenti disattivati e permessi
- validazione, header di sicurezza e CORS
- conversione dei comandi verso Home Assistant e luci scollegate
- scene attivate solo in parte
- programmazioni: doppia esecuzione, giorni, fuso orario
- corrispondenza tra documentazione e schemi

```bash
cd server
npm test
```

La configurazione sta in `server/.env.test`, con le stesse variabili di `server/.env`. Il database deve avere un nome che finisce con `_test`, altrimenti i test si rifiutano di partire: a ogni esecuzione viene svuotato.

## Autore

Francesco Occhineri, [GitHub](https://github.com/FrancescoOcchineri)
