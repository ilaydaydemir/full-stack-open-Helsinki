# Bloglist backend

Requires Node.js and MongoDB. Copy `.env.example` to `.env`, set `MONGODB_URI` to your database connection string, and set `SECRET` to a long random secret.

```sh
npm install
npm run dev
```

The API provides `GET` and `POST /api/users`, `POST /api/login`, and `GET` and `POST /api/blogs`. Blog creation and deletion require an `Authorization: Bearer <token>` header. A blog can only be deleted by its creator; `PUT /api/blogs/:id` updates blog fields such as likes.

Run `npm test` for the tests. To run API integration tests, set `TEST_MONGODB_URI` to a separate database whose name contains `test`. The integration tests clear that database's blogs and users collections.
