require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const app = require('./app')
const uri = process.env.MONGODB_URI
if (!process.env.SECRET) {
  console.error('Set SECRET before starting the server.')
  process.exit(1)
}
if (!uri) {
  console.error('Set MONGODB_URI before starting the server.')
  process.exit(1)
}
mongoose.connect(uri)
  .then(() => app.listen(process.env.PORT || 3003, () => console.log(`Server running on port ${process.env.PORT || 3003}`)))
  .catch(error => { console.error('Database connection failed:', error.message); process.exit(1) })
