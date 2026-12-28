const express = require('express')
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const { tokenExtractor } = require('./utils/middleware')

const app = express()
app.use(express.json())
app.use(tokenExtractor)
app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)
app.use((_request, response) => response.status(404).json({ error: 'unknown endpoint' }))
app.use((error, _request, response, _next) => {
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  if (error.name === 'CastError') return response.status(400).json({ error: 'malformatted id' })
  if (error.code === 11000) return response.status(400).json({ error: 'username must be unique' })
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return response.status(401).json({ error: 'invalid or expired token' })
  if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'invalid JSON' })
  console.error(error.message)
  response.status(500).json({ error: 'server error' })
})

module.exports = app
