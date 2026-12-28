const jwt = require('jsonwebtoken')
const User = require('../models/user')
const mongoose = require('mongoose')

const tokenExtractor = (request, _response, next) => {
  const authorization = request.get('authorization')
  if (authorization && /^Bearer\s+/i.test(authorization)) {
    request.token = authorization.replace(/^Bearer\s+/i, '')
  }
  next()
}

const userExtractor = async (request, response, next) => {
  if (!request.token) return response.status(401).json({ error: 'token missing' })
  const decoded = jwt.verify(request.token, process.env.SECRET)
  if (!decoded || typeof decoded !== 'object' || !mongoose.isValidObjectId(decoded.id)) {
    return response.status(401).json({ error: 'invalid token' })
  }
  const user = await User.findById(decoded.id)
  if (!user) return response.status(401).json({ error: 'invalid token' })
  request.user = user
  next()
}

module.exports = { tokenExtractor, userExtractor }
