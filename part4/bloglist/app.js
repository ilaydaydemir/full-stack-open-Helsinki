const express = require('express')
const blogsRouter = require('./controllers/blogs')

const app = express()
app.use(express.json())
app.use('/api/blogs', blogsRouter)
app.use((request, response) => response.status(404).json({ error: 'unknown endpoint' }))
app.use((error, request, response, next) => {
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  console.error(error.message)
  response.status(500).json({ error: 'server error' })
})

module.exports = app
