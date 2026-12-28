require('dotenv').config({ quiet: true })
process.env.SECRET = 'a-test-only-secret'
const { describe, test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const uri = process.env.TEST_MONGODB_URI
const api = supertest(app)
const initialBlogs = [
  { title: 'First blog', author: 'Ada', url: 'https://example.com/first', likes: 3 },
  { title: 'Second blog', author: 'Grace', url: 'https://example.com/second', likes: 7 },
]

describe('blog and user API', { skip: !uri && 'Set TEST_MONGODB_URI to a dedicated test database' }, () => {
  let token
  let otherToken
  let owner

  before(async () => {
    await mongoose.connect(uri)
    if (!mongoose.connection.name.toLowerCase().includes('test')) throw new Error('TEST_MONGODB_URI must name a test database')
    await User.init()
  })
  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    const passwordHash = await bcrypt.hash('password', 4)
    owner = await new User({ username: 'owner', name: 'Owner', passwordHash }).save()
    await new User({ username: 'other', name: 'Other', passwordHash }).save()
    const blogs = await Blog.insertMany(initialBlogs.map(blog => ({ ...blog, user: owner._id })))
    owner.blogs = blogs.map(blog => blog._id)
    await owner.save()
    token = (await api.post('/api/login').send({ username: 'owner', password: 'password' }).expect(200)).body.token
    otherToken = (await api.post('/api/login').send({ username: 'other', password: 'password' }).expect(200)).body.token
  })
  after(async () => { await mongoose.connection.close() })

  test('GET returns all blogs with id and populated user without token', async () => {
    const response = await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
    assert.equal(response.body.length, initialBlogs.length)
    assert.ok(response.body.every(blog => blog.id && !blog._id && blog.user.username === 'owner'))
  })
  test('authenticated POST adds a blog and associates it with its creator', async () => {
    const blog = { title: 'New blog', author: 'Lin', url: 'https://example.com/new', likes: 4 }
    const response = await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(blog).expect(201)
    assert.equal(response.body.user.id, owner.id)
    assert.equal(await Blog.countDocuments(), initialBlogs.length + 1)
    const users = await api.get('/api/users').expect(200)
    assert.ok(users.body.find(user => user.id === owner.id).blogs.some(entry => entry.id === response.body.id))
    assert.ok(users.body.every(user => user.passwordHash === undefined))
  })
  test('missing likes defaults to zero', async () => {
    const response = await api.post('/api/blogs').set('Authorization', `Bearer ${token}`)
      .send({ title: 'No likes', author: 'Lin', url: 'https://example.com' }).expect(201)
    assert.equal(response.body.likes, 0)
  })
  for (const field of ['title', 'url']) {
    test(`POST without ${field} is rejected`, async () => {
      const blog = { title: 'New blog', url: 'https://example.com' }
      delete blog[field]
      const response = await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(blog).expect(400)
      assert.ok(response.body.error)
      assert.equal(await Blog.countDocuments(), initialBlogs.length)
    })
  }
  test('POST without token is rejected', async () => {
    await api.post('/api/blogs').send({ title: 'No token', url: 'https://example.com' }).expect(401)
    assert.equal(await Blog.countDocuments(), initialBlogs.length)
  })
  test('POST with invalid token is rejected', async () => {
    await api.post('/api/blogs').set('Authorization', 'Bearer invalid').send({ title: 'A', url: 'https://example.com' }).expect(401)
  })
  test('expired and unknown-user tokens are rejected', async () => {
    const expired = jwt.sign({ id: owner.id }, process.env.SECRET, { expiresIn: -1 })
    const unknown = jwt.sign({ id: new mongoose.Types.ObjectId().toString() }, process.env.SECRET)
    const malformed = jwt.sign({ id: 'not-an-id' }, process.env.SECRET)
    for (const badToken of [expired, unknown, malformed]) {
      await api.post('/api/blogs').set('Authorization', `Bearer ${badToken}`).send({ title: 'A', url: 'https://example.com' }).expect(401)
    }
    assert.equal(await Blog.countDocuments(), initialBlogs.length)
  })
  test('PUT updates likes', async () => {
    const blog = await Blog.findOne({})
    const response = await api.put(`/api/blogs/${blog.id}`).send({ likes: 42 }).expect(200)
    assert.equal(response.body.likes, 42)
    assert.equal((await Blog.findById(blog.id)).likes, 42)
  })
  test('owner can delete a blog and user reference is removed', async () => {
    const blog = await Blog.findOne({})
    await api.delete(`/api/blogs/${blog.id}`).set('Authorization', `Bearer ${token}`).expect(204)
    assert.equal(await Blog.findById(blog.id), null)
    assert.ok(!(await User.findById(owner.id)).blogs.some(id => id.toString() === blog.id))
  })
  test('another user cannot delete the blog', async () => {
    const blog = await Blog.findOne({})
    await api.delete(`/api/blogs/${blog.id}`).set('Authorization', `Bearer ${otherToken}`).expect(403)
    assert.ok(await Blog.findById(blog.id))
  })
  test('deletion without a token is rejected', async () => {
    const blog = await Blog.findOne({})
    await api.delete(`/api/blogs/${blog.id}`).expect(401)
    assert.ok(await Blog.findById(blog.id))
  })
  test('valid user is created with hashed password', async () => {
    const response = await api.post('/api/users').send({ username: 'newuser', name: 'New', password: 'secret' }).expect(201)
    assert.equal(response.body.passwordHash, undefined)
    const user = await User.findOne({ username: 'newuser' })
    assert.ok(await bcrypt.compare('secret', user.passwordHash))
    assert.notEqual(user.passwordHash, 'secret')
  })
  for (const [description, body] of [
    ['missing username', { password: 'secret' }],
    ['short username', { username: 'ab', password: 'secret' }],
    ['missing password', { username: 'newuser' }],
    ['short password', { username: 'newuser', password: 'ab' }],
    ['duplicate username', { username: 'owner', password: 'secret' }],
  ]) {
    test(`rejects ${description}`, async () => {
      const count = await User.countDocuments()
      const response = await api.post('/api/users').send(body).expect(400)
      assert.ok(response.body.error)
      assert.equal(await User.countDocuments(), count)
    })
  }
  test('login rejects incorrect credentials', async () => {
    await api.post('/api/login').send({ username: 'owner', password: 'wrong' }).expect(401)
    await api.post('/api/login').send({ username: 'missing', password: 'password' }).expect(401)
  })
})
