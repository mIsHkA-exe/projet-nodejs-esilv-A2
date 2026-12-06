// PROVISOIRE (Dev 3) : coquille de l'appli pour brancher les pages listes.
// Quand le Dev 1 livre le routeur et l'auth, garder seulement les routes
// /lists, /lists/generate et /lists/:id et les pages de src/pages/lists.
import { useSyncExternalStore } from 'react'
import { clearSession, getCurrentUser, getToken } from './api/client.js'
import { navigate, useHashPath } from './lib/hashRouter.js'
import DevLogin from './components/DevLogin.jsx'
import ListsPage from './pages/lists/ListsPage.jsx'
import ListDetailPage from './pages/lists/ListDetailPage.jsx'
import GenerateListPage from './pages/lists/GenerateListPage.jsx'
import './pages/lists/lists.css'

function subscribeSession(callback) {
  window.addEventListener('session-change', callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener('session-change', callback)
    window.removeEventListener('storage', callback)
  }
}

function renderRoute(path, user) {
  if (path === '/lists') return <ListsPage user={user} navigate={navigate} />
  if (path === '/lists/generate') return <GenerateListPage navigate={navigate} />

  const match = path.match(/^\/lists\/(\d+)$/)
  if (match) return <ListDetailPage key={match[1]} id={Number(match[1])} navigate={navigate} />

  return (
    <div className="card">
      <p>Page introuvable.</p>
      <a href="#/lists">Retour à mes listes</a>
    </div>
  )
}

export default function App() {
  const token = useSyncExternalStore(subscribeSession, getToken)
  const path = useHashPath()
  const user = token ? getCurrentUser() : null

  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/lists">Recettes &amp; courses</a>
        {user && (
          <nav>
            <a href="#/lists" className={path === '/lists' ? 'active' : ''}>
              Mes listes
            </a>
            <a href="#/lists/generate" className={path === '/lists/generate' ? 'active' : ''}>
              Générer depuis des recettes
            </a>
            <span className="muted">
              {user.prenom ?? user.email}
              {user.role === 'admin' && ' (admin)'}
            </span>
            <button type="button" className="link" onClick={clearSession}>
              Déconnexion
            </button>
          </nav>
        )}
      </header>
      <main>{user ? renderRoute(path, user) : <DevLogin />}</main>
    </div>
  )
}
