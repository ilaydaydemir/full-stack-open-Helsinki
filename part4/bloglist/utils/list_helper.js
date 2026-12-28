const dummy = () => 1
const totalLikes = blogs => blogs.reduce((sum, blog) => sum + blog.likes, 0)
const favoriteBlog = blogs => blogs.reduce((favorite, blog) =>
  !favorite || blog.likes > favorite.likes ? blog : favorite, null)

const mostBy = (blogs, value, key) => {
  if (blogs.length === 0) return null
  const totals = blogs.reduce((acc, blog) => {
    acc[blog.author] = (acc[blog.author] || 0) + value(blog)
    return acc
  }, Object.create(null))
  const author = Object.keys(totals).reduce((best, author) => totals[author] > totals[best] ? author : best)
  return { author, [key]: totals[author] }
}
const mostBlogs = blogs => mostBy(blogs, () => 1, 'blogs')
const mostLikes = blogs => mostBy(blogs, blog => blog.likes, 'likes')

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
