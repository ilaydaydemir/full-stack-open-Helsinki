require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const Person = require('./models/person')

const [password, name, number] = process.argv.slice(2)
const template = process.env.MONGODB_URI_TEMPLATE
const uri = template && password ? template.replace('<password>', encodeURIComponent(password)) : process.env.MONGODB_URI
if (!uri || (name && !number) || (!name && number)) {
  console.error('Set MONGODB_URI or MONGODB_URI_TEMPLATE, then run: node mongo.js <password> [name number]')
  process.exit(1)
}

async function main() {
  await mongoose.connect(uri)
  if (name && number) {
    await new Person({ name, number }).save()
    console.log(`added ${name} number ${number} to phonebook`)
  } else {
    console.log('phonebook:')
    const persons = await Person.find({})
    persons.forEach(person => console.log(`${person.name} ${person.number}`))
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 }).finally(() => mongoose.connection.close())
