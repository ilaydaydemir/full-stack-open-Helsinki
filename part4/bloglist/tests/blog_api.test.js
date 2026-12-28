require('dotenv').config({ quiet: true })
const { describe, test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')

const uri = process.env.TEST_MONGODB_URI
const api = supertest(app)
const initialBlogs = [
  { title: 'First blog', author: 'Ada', url: 'https://example.com/first', likes: 3 },
  { title: 'Second blog', author: 'Grace', url: 'https://example.com/second', likes: 7 },
]

describe('blog API', { skip: !uri && 'Set TEST_MONGODB_URI to a dedicated test database' }, () => {
  before(async () => {
    await mongoose.connect(uri)
    if (!mongoose.connection.name.toLowerCase().includes('test')) throw new Error('TEST_MONGODB_URI must name a test database')
  })
  beforeEach(async () => {
    await Blog.deleteMany({})
    await Blog.insertMany(initialBlogs)
  })
  after(async () => { await mongoose.connection.close() })

  test('GET returns the expected blogs as JSON with id', async () => {
    const response = await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
    assert.equal(response.body.length, initialBlogs.length)
    assert.ok(response.body.every(blog => blog.id && !blog._id))
  })
  test('POST adds a blog', async () => {
    const blog = { title: 'New blog', author: 'Lin', url: 'https://example.com/new', likes: 4 }
    await api.post('/api/blogs').send(blog).expect(201)
    const blogs = await Blog.find({})
    assert.equal(blogs.length, initialBlogs.length + 1)
    assert.ok(blogs.some(entry => entry.title === blog.title))
  })
  test('missing likes defaults to zero', async () => {
    const response = await api.post('/api/blogs').send({ title: 'No likes', author: 'Lin', url: 'https://example.com' }).expect(201)
    assert.equal(response.body.likes, 0)
  })
})
