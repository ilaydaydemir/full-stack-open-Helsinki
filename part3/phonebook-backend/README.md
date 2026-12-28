# Phonebook backend

Requires Node.js and MongoDB. Copy `.env.example` to `.env` and set `MONGODB_URI` to your database connection string.

```sh
npm install
npm run dev
```

The API is available at `/api/persons`. The included production frontend is served from `/`. To develop the frontend separately, run `npm install` and `npm run dev` in `frontend`; the Vite proxy sends API requests to port 3001.

To rebuild the frontend, run `npm run build:frontend` from this directory. For database CLI use, set `MONGODB_URI` or set `MONGODB_URI_TEMPLATE` with `<password>` in place of the password, then run `node mongo.js <password> [name number]`.
