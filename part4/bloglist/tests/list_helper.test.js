const { describe, test } = require('node:test')
const assert = require('node:assert/strict')
const helper = require('../utils/list_helper')

const blogs = [
  { title: 'First', author: 'Ada', likes: 5 },
  { title: 'Second', author: 'Ada', likes: 2 },
  { title: 'Third', author: 'Grace', likes: 9 },
]

test('dummy returns one', () => assert.equal(helper.dummy([]), 1))
describe('totalLikes', () => {
  test('empty list', () => assert.equal(helper.totalLikes([]), 0))
  test('one blog', () => assert.equal(helper.totalLikes([blogs[0]]), 5))
  test('multiple blogs', () => assert.equal(helper.totalLikes(blogs), 16))
})
describe('favoriteBlog', () => {
  test('empty list', () => assert.equal(helper.favoriteBlog([]), null))
  test('blog with most likes', () => assert.deepEqual(helper.favoriteBlog(blogs), blogs[2]))
})
describe('mostBlogs', () => {
  test('empty list', () => assert.equal(helper.mostBlogs([]), null))
  test('counts blogs by author', () => assert.deepEqual(helper.mostBlogs(blogs), { author: 'Ada', blogs: 2 }))
})
describe('mostLikes', () => {
  test('empty list', () => assert.equal(helper.mostLikes([]), null))
  test('sums likes by author', () => assert.deepEqual(helper.mostLikes(blogs), { author: 'Grace', likes: 9 }))
})
