const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const Person = require('./models/person')

const app = express()
app.use(cors())
app.use(express.json())
morgan.token('body', request => request.method === 'POST' ? JSON.stringify(request.body) : '')
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))
app.use(express.static('dist'))

app.get('/api/persons', async (request, response) => {
  response.json(await Person.find({}))
})

app.get('/info', async (request, response) => {
  const count = await Person.countDocuments({})
  response.send(`<p>Phonebook has info for ${count} people</p><p>${new Date()}</p>`)
})

app.get('/api/persons/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)
  if (!person) return response.status(404).end()
  response.json(person)
})

app.post('/api/persons', async (request, response) => {
  const { name, number } = request.body || {}
  if (!name || !number) return response.status(400).json({ error: 'name and number are required' })
  if (await Person.exists({ name: name.trim() })) return response.status(400).json({ error: 'name must be unique' })
  const person = await new Person({ name, number }).save()
  response.status(201).json(person)
})

app.put('/api/persons/:id', async (request, response) => {
  const { name, number } = request.body || {}
  const person = await Person.findByIdAndUpdate(request.params.id, { name, number }, { returnDocument: 'after', runValidators: true, context: 'query' })
  if (!person) return response.status(404).end()
  response.json(person)
})

app.delete('/api/persons/:id', async (request, response) => {
  await Person.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

app.use((request, response) => response.status(404).json({ error: 'unknown endpoint' }))
app.use((error, _request, response, _next) => {
  if (error.name === 'CastError') return response.status(400).json({ error: 'malformatted id' })
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'invalid JSON' })
  console.error(error.message)
  response.status(500).json({ error: 'server error' })
})

module.exports = app
