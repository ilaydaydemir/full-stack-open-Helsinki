const router = require('express').Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/user')

router.post('/', async (request, response) => {
  const { username, password } = request.body || {}
  const user = typeof username === 'string' ? await User.findOne({ username }) : null
  const passwordCorrect = user && typeof password === 'string' && await bcrypt.compare(password, user.passwordHash)
  if (!passwordCorrect) return response.status(401).json({ error: 'invalid username or password' })
  const token = jwt.sign({ username: user.username, id: user.id }, process.env.SECRET, { expiresIn: '1h' })
  response.status(200).json({ token, username: user.username, name: user.name })
})

module.exports = router
