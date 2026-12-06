// PROVISOIRE (Dev 3) : formulaire de connexion minimal pour tester les pages
// listes. À supprimer quand la page de login du Dev 1 sera fusionnée.
import { useState } from 'react'
import { saveSession } from '../api/client.js'
import { login } from '../api/lists.js'

export default function DevLogin() {
  const [email, setEmail] = useState('alice@recettes.test')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      saveSession(await login(email, password))
    } catch (err) {
      setError(err.status === 401 ? 'Email ou mot de passe incorrect.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card dev-login" onSubmit={handleSubmit}>
      <h2>Connexion (provisoire)</h2>
      <p className="muted">
        En attendant la page du Dev 1. Comptes de démo : alice@, bob@ ou
        admin@recettes.test, mot de passe Password123!
      </p>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Mot de passe
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  )
}
