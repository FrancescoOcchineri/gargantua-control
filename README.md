# gargantua-control

[![CI](https://github.com/FrancescoOcchineri/gargantua-control/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/FrancescoOcchineri/gargantua-control/actions/workflows/ci.yml)

An app to run my home: lights, scenes, schedules and TARS, my home assistant.

The name comes from _Interstellar_: Gargantua is the black hole, TARS is the robot.

## Why I built it

At home I already use Home Assistant for the lights and an assistant based on Rasa, running on a Raspberry Pi. I wanted a single place to control them from, with my own scenes, schedules and a history of what happens.

It's also the project I use to practise building a complete application, from the database to the interface.

## What it does

- turn lights on and off and adjust them: brightness, white temperature and colour
- create scenes from the current state of the lights, activate them and delete them
- schedule a scene at a given time, on the days I choose
- talk to TARS and read the chat history
- browse the activity log, filtered by origin and result

Everything is available both from the web panel and from the REST API.

## How it's built

```text
React  ──►  Express  ──►  PostgreSQL
                     ──►  Home Assistant   (lights)
                     ──►  Rasa             (TARS)
```

The browser only talks to Express. The Home Assistant tokens stay on the server.

**Backend:** Node.js, Express 5, PostgreSQL, Prisma 7, Zod, JWT, Vitest and Supertest

**Frontend:** React 19, Vite, React Router, TanStack Query, CSS

The code, the API and the interface are in Italian.

## Some choices

**One schema for validation and documentation.** Zod schemas check the incoming data, and the OpenAPI documentation is generated from those same schemas. If I change a field or a limit, the documentation changes with it.

**A scene can partly succeed.** If one lamp is disconnected, the others still turn on. The API returns the result for each light, and the interface says which one didn't work.

**`fetch` instead of axios.** I needed the token, consistent errors and expired session handling: it all fits in one file, `client/src/api/client.js`.

**Sliders don't flood the network.** Dragging the brightness sends a single request, once you stop.

**Schedules don't run twice.** The server checks the times every 30 seconds, so it goes over the same minute more than once. Before activating a scene it marks the run in the database with a conditional update: if it already ran in that minute, it's skipped. Times follow the Italian time zone, even if the server runs in UTC.

**The log doesn't block commands.** Light commands, activated scenes and messages to TARS are logged with their origin and result. If writing to the log fails, the light still turns on.

## Security

- **Passwords** are stored with bcrypt and never returned by the API.
- **Login** is limited to 10 failed attempts every 15 minutes. The response is the same for a wrong password and an unknown user, and in that case a fake hash is compared too, so response times don't reveal which users exist.
- **JWT access** with an expiry. The user is read again from the database on every request, so disabling them or changing their role takes effect immediately. Without a token, only the login, the server status and the documentation are reachable.
- **Roles**: only an admin can clear the activity log.
- **Incoming data** is checked with Zod. Unexpected fields in commands and scenes are rejected, and a request body can't exceed 10 KB.
- **HTTP headers** are set with Helmet, and CORS is open only to the configured origins.
- **Errors** don't expose internal details in production: unexpected ones go to the server logs.
- **Secrets** live only in `.env` files, excluded from git. The configuration is checked at startup: if something is missing, or the JWT key is too short, the server doesn't start.

## Running it locally

You need Node.js (I use version 24) and Docker.

1. Copy `.env.example` to `.env`, both in the root folder and in `server/`, and fill in the values. The database user and password must match in the two files.

2. Start the database from the root folder:

   ```bash
   docker compose up -d
   ```

3. Start the backend:

   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```

   The seed creates the admin user with the credentials set in `server/.env`.

4. In another terminal, start the frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

The panel is at `http://localhost:5173`, the API documentation at `http://localhost:3000/api/docs`.

The app also starts without Home Assistant and Rasa: any valid address in `.env` will do. Login and the scene list work, while lights and chat show an error.

## Tests

These are integration tests: they send real HTTP requests to the API and use a separate PostgreSQL database. Only Home Assistant is simulated, so I can test failures too. Among other things, they cover:

- login, expired tokens, disabled users and permissions
- validation, security headers and CORS
- converting commands for Home Assistant, and disconnected lights
- partly activated scenes
- schedules: double runs, days, time zone
- documentation matching the schemas

```bash
cd server
npm test
```

Before the first run, copy `server/.env.test.example` to `server/.env.test` and set your local database credentials. The database name must end in `_test`, otherwise the tests refuse to start: it gets emptied on every run.

The same tests, plus the client lint and build, run on GitHub Actions for every pull request.

## Author

Francesco Occhineri, [GitHub](https://github.com/FrancescoOcchineri)
