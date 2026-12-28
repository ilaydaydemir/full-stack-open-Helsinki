require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const app = require('./app')

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error('Set MONGODB_URI before starting the server.')
  process.exit(1)
}

mongoose.connect(uri)
  .then(() => {
    const port = process.env.PORT || 3001
    app.listen(port, () => console.log(`Server running on port ${port}`))
  })
  .catch(error => {
    console.error('Database connection failed:', error.message)
    process.exit(1)
  })
