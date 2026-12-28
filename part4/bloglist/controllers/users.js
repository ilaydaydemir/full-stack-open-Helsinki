const router = require('express').Router()
const bcrypt = require('bcrypt')
const User = require('../models/user')

router.get('/', async (_request, response) => {
  const users = await User.find({}).populate('blogs', { title: 1, author: 1, url: 1, likes: 1 })
  response.json(users)
})

router.post('/', async (request, response) => {
  const { username, name, password } = request.body || {}
  if (typeof username !== 'string' || username.trim().length < 3) {
    return response.status(400).json({ error: 'username must be at least 3 characters long' })
  }
  if (typeof password !== 'string' || password.length < 3 || Buffer.byteLength(password, 'utf8') > 72) {
    return response.status(400).json({ error: 'password must be at least 3 characters and at most 72 bytes long' })
  }
  const normalizedUsername = username.trim()
  if (await User.exists({ username: normalizedUsername })) {
    return response.status(400).json({ error: 'username must be unique' })
  }
  const passwordHash = await bcrypt.hash(password, 10)
  const user = new User({ username: normalizedUsername, name, passwordHash })
  const saved = await user.save()
  response.status(201).json(saved)
})

module.exports = router
