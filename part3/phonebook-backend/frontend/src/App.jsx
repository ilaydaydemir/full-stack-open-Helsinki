import { useEffect, useState } from 'react'
import personService from './services/persons'
import './index.css'

const Filter = ({ filter, onChange }) => (
  <div>filter shown with <input value={filter} onChange={onChange} /></div>
)

const PersonForm = ({ onSubmit, newName, onNameChange, newNumber, onNumberChange, disabled }) => (
  <form onSubmit={onSubmit}>
    <div>name: <input value={newName} onChange={onNameChange} /></div>
    <div>number: <input value={newNumber} onChange={onNumberChange} /></div>
    <div><button type="submit" disabled={disabled}>add</button></div>
  </form>
)

const Persons = ({ persons, onDelete }) => (
  <div>
    {persons.map(person => (
      <p key={person.id}>
        {person.name} {person.number} <button onClick={() => onDelete(person)}>delete</button>
      </p>
    ))}
  </div>
)

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    personService.getAll()
      .then(data => setPersons(data))
      .catch(() => setNotification({ type: 'error', message: 'Could not load phonebook entries.' }))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!notification) return
    const timer = setTimeout(() => setNotification(null), 5000)
    return () => clearTimeout(timer)
  }, [notification])

  const addPerson = async (event) => {
    event.preventDefault()
    const name = newName.trim()
    const number = newNumber.trim()
    if (!name || !number) return

    const existing = persons.find(person => person.name.toLowerCase() === name.toLowerCase())
    if (existing && !window.confirm(`${existing.name} is already added to phonebook, replace the old number with a new one?`)) return

    try {
      if (existing) {
        const updated = await personService.update(existing.id, { ...existing, number })
        setPersons(current => current.map(person => person.id === existing.id ? updated : person))
      } else {
        const created = await personService.create({ name, number })
        setPersons(current => current.concat(created))
      }
      setNewName('')
      setNewNumber('')
      setNotification({ type: 'success', message: existing ? `Updated ${existing.name}` : `Added ${name}` })
    } catch (error) {
      if (existing && error.response?.status === 404) {
        setPersons(current => current.filter(person => person.id !== existing.id))
        setNotification({ type: 'error', message: `${existing.name} has already been removed from the server.` })
      } else {
        setNotification({ type: 'error', message: error.response?.data?.error || 'Could not save the phonebook entry.' })
      }
    }
  }

  const deletePerson = async (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) return
    try {
      await personService.remove(person.id)
      setPersons(current => current.filter(entry => entry.id !== person.id))
      setNotification({ type: 'success', message: `Deleted ${person.name}` })
    } catch {
      setNotification({ type: 'error', message: 'Could not delete the phonebook entry.' })
    }
  }

  const shownPersons = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      {notification && <p className={`notification ${notification.type}`} role="status">{notification.message}</p>}
      <Filter filter={filter} onChange={event => setFilter(event.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={event => setNewName(event.target.value)}
        newNumber={newNumber}
        onNumberChange={event => setNewNumber(event.target.value)}
        disabled={loading}
      />
      <h3>Numbers</h3>
      <Persons persons={shownPersons} onDelete={deletePerson} />
    </div>
  )
}

export default App
