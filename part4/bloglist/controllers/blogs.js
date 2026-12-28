const router = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const { userExtractor } = require('../utils/middleware')

router.get('/', async (_request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

router.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body || {}
  const blog = new Blog({ title, author, url, likes, user: request.user._id })
  const saved = await blog.save()
  await User.findByIdAndUpdate(request.user._id, { $addToSet: { blogs: saved._id } })
  response.status(201).json(await saved.populate('user', { username: 1, name: 1 }))
})

router.delete('/:id', userExtractor, async (request, response) => {
  const blog = await Blog.findById(request.params.id)
  if (!blog) return response.status(404).end()
  if (!blog.user || blog.user.toString() !== request.user.id) {
    return response.status(403).json({ error: 'only the creator may delete this blog' })
  }
  await Blog.deleteOne({ _id: blog._id })
  await User.findByIdAndUpdate(request.user._id, { $pull: { blogs: blog._id } })
  response.status(204).end()
})

router.put('/:id', async (request, response) => {
  const { title, author, url, likes } = request.body || {}
  const changes = Object.fromEntries(Object.entries({ title, author, url, likes }).filter(([, value]) => value !== undefined))
  const blog = await Blog.findByIdAndUpdate(request.params.id, changes, { returnDocument: 'after', runValidators: true })
    .populate('user', { username: 1, name: 1 })
  if (!blog) return response.status(404).end()
  response.json(blog)
})

module.exports = router
