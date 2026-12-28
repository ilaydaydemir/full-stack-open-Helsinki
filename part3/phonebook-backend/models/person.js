const mongoose = require('mongoose')

const personSchema = new mongoose.Schema({
  name: { type: String, required: true, minlength: 3, trim: true },
  number: {
    type: String,
    required: true,
    minlength: 8,
    validate: {
      validator: value => /^\d{2,3}-\d+$/.test(value),
      message: 'number must have a two or three digit prefix followed by a hyphen and digits',
    },
  },
})

personSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  },
})

module.exports = mongoose.model('Person', personSchema)
