import { useEffect, useState } from 'react'

const Weather = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState('')
  const coordinates = country.capitalInfo?.latlng
  const latitude = coordinates?.[0]
  const longitude = coordinates?.[1]

  useEffect(() => {
    setWeather(null)
    setError('')
    if (latitude == null || longitude == null) return
    const controller = new AbortController()
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m&wind_speed_unit=ms`
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Weather request failed')
        return response.json()
      })
      .then(data => setWeather(data.current))
      .catch(error => {
        if (error.name !== 'AbortError') setError('Weather information is unavailable.')
      })
    return () => controller.abort()
  }, [latitude, longitude])

  if (!country.capital?.[0]) return null
  return (
    <div>
      <h2>Weather in {country.capital[0]}</h2>
      {latitude == null || longitude == null ? <p>Weather information is unavailable.</p> :
        error ? <p>{error}</p> : weather ? (
          <div>
            <p>temperature {weather.temperature_2m} °C</p>
            <p>wind {weather.wind_speed_10m} m/s</p>
          </div>
        ) : <p>Loading weather...</p>}
    </div>
  )
}

const Country = ({ country }) => (
  <div>
    <h1>{country.name.common}</h1>
    <p>capital {country.capital?.join(', ') || 'Not available'}</p>
    <p>area {country.area}</p>
    <h2>Languages</h2>
    <ul>{Object.entries(country.languages || {}).map(([code, language]) => <li key={code}>{language}</li>)}</ul>
    <img src={country.flags.svg} alt={country.flags.alt || `Flag of ${country.name.common}`} width="150" />
    <Weather country={country} />
  </div>
)

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    fetch('https://studies.cs.helsinki.fi/restcountries/api/all', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Country request failed')
        return response.json()
      })
      .then(data => { setCountries(data); setLoading(false) })
      .catch(error => {
        if (error.name !== 'AbortError') {
          setError('Could not load countries.')
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [])

  const matches = query.trim() ? countries.filter(country =>
    country.name.common.toLowerCase().includes(query.trim().toLowerCase())
  ) : []
  const shownCountry = selected || (matches.length === 1 ? matches[0] : null)

  return (
    <div>
      <label>find countries <input value={query} onChange={event => { setQuery(event.target.value); setSelected(null) }} /></label>
      {loading ? <p>Loading countries...</p> : error ? <p>{error}</p> :
        shownCountry ? <Country country={shownCountry} /> :
        matches.length > 10 ? <p>Too many matches, specify another filter</p> :
        matches.length > 0 ? matches.map(country => (
          <p key={country.cca3}>{country.name.common} <button onClick={() => setSelected(country)}>show</button></p>
        )) : query.trim() ? <p>No countries found</p> : null}
    </div>
  )
}

export default App
