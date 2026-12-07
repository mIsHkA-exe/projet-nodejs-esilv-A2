// Page « Mes listes » : listes visibles par l'utilisateur, création, suppression.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createList, deleteList, fetchLists, VISIBILITY_LABELS } from '../../api/lists.js'

function ownerName(owner) {
  if (!owner) return ''
  return [owner.prenom, owner.nom].filter(Boolean).join(' ') || owner.email
}

export default function ListsPage({ user, navigate }) {
  const [lists, setLists] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      fetchLists({ search: search.trim(), onlyMine })
        .then((data) => {
          if (cancelled) return
          setLists(data)
          setError('')
        })
        .catch((err) => !cancelled && setError(err.message))
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search, onlyMine, reloadKey])

  async function handleDelete(list) {
    if (!window.confirm(`Supprimer la liste « ${list.name} » et tous ses articles ?`)) return
    try {
      await deleteList(list.id)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const canWrite = (list) => user.role === 'admin' || list.user_id === user.id

  return (
    <section>
      <div className="page-title">
        <h1>Mes listes de courses</h1>
        <button type="button" onClick={() => navigate('/lists/generate')}>
          Générer depuis des recettes
        </button>
      </div>

      <NewListForm onCreated={(list) => navigate(`/lists/${list.id}`)} />

      <div className="toolbar">
        <input
          type="search"
          placeholder="Rechercher une liste…"
          aria-label="Rechercher une liste"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="inline">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
          />
          Seulement les miennes
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {lists === null && !error && <p className="muted">Chargement…</p>}
      {lists?.length === 0 && (
        <p className="muted">
          Aucune liste{search ? ' ne correspond à cette recherche' : ' pour le moment'}.
        </p>
      )}

      <ul className="list-cards">
        {lists?.map((list) => {
          const done = list.items.filter((item) => item.checked).length
          const mine = list.user_id === user.id
          return (
            <li key={list.id} className="card list-card">
              <Link to={`/lists/${list.id}`} className="list-card-main">
                <strong>{list.name}</strong>
                <span className={`badge badge-${list.visibility}`}>
                  {VISIBILITY_LABELS[list.visibility]}
                </span>
                <span className="muted">
                  {mine ? 'À moi' : `De ${ownerName(list.owner)}`} · {done}/{list.items.length}{' '}
                  {list.items.length > 1 ? 'articles cochés' : 'article coché'}
                </span>
                <Progress done={done} total={list.items.length} />
              </Link>
              {canWrite(list) && (
                <button type="button" className="danger small" onClick={() => handleDelete(list)}>
                  Supprimer
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Progress({ done, total }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)
  return (
    <span className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${percent}%` }} />
    </span>
  )
}

function NewListForm({ onCreated }) {
  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) return setError('Donne un nom à la liste.')
    setBusy(true)
    setError('')
    try {
      onCreated(await createList({ name: name.trim(), visibility }))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="card form-row" onSubmit={handleSubmit}>
      <label>
        Nouvelle liste
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex. : Courses du week-end"
          maxLength={255}
        />
      </label>
      <label>
        Visibilité
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="private">Privée</option>
          <option value="public">Publique</option>
        </select>
      </label>
      <button type="submit" disabled={busy}>
        Créer
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
