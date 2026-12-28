# Bloglist backend

Requires Node.js and MongoDB. Copy `.env.example` to `.env` and set `MONGODB_URI` to a database connection string.

```sh
npm install
npm run dev
```

The API is available at `/api/blogs`. Run `npm test` for the tests. To run the API integration tests, set `TEST_MONGODB_URI` to a separate database whose name contains `test`. The integration tests clear that test database's blogs collection.
