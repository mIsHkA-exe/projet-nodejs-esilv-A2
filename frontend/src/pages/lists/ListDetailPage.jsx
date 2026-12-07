// Détail d'une liste : articles à cocher, ajout d'articles ou d'une recette,
// renommage, visibilité, partage. Lecture seule si l'utilisateur n'a pas le
// droit d'écrire (le back ne renvoie `sharedWith` qu'à ceux qui peuvent écrire).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  addItem,
  addRecipeToList,
  deleteItem,
  deleteList,
  fetchIngredients,
  fetchList,
  fetchRecipes,
  formatQuantity,
  shareList,
  unshareList,
  updateItem,
  updateList,
  VISIBILITY_LABELS,
} from '../../api/lists.js'

const MAX_QUANTITY = 100000

function personName(user) {
  return [user.prenom, user.nom].filter(Boolean).join(' ') || user.email
}

export default function ListDetailPage({ id, navigate }) {
  const [list, setList] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchList(id)
      .then((data) => !cancelled && setList(data))
      .catch((err) => !cancelled && setLoadError(err))
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const reload = () => setReloadKey((k) => k + 1)

  // Exécute une action, affiche l'erreur éventuelle, puis recharge la liste.
  async function run(action) {
    setError('')
    try {
      await action()
      reload()
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  if (loadError) {
    const message =
      loadError.status === 404
        ? "Cette liste n'existe pas (ou plus)."
        : loadError.status === 403
          ? "Cette liste n'est pas partagée avec toi."
          : loadError.message
    return (
      <div className="card">
        <p className="error">{message}</p>
        <Link to="/lists">Retour à mes listes</Link>
      </div>
    )
  }
  if (!list) return <p className="muted">Chargement…</p>

  const canEdit = Array.isArray(list.sharedWith)
  const done = list.items.filter((item) => item.checked).length

  async function toggleItem(item) {
    const checked = !item.checked
    setList((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === item.id ? { ...it, checked } : it)),
    }))
    try {
      await updateItem(list.id, item.id, { checked })
    } catch (err) {
      setError(err.message)
      reload()
    }
  }

  async function handleDeleteList() {
    if (!window.confirm(`Supprimer la liste « ${list.name} » et tous ses articles ?`)) return
    try {
      await deleteList(list.id)
      navigate('/lists')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <Link to="/lists" className="back">
        ← Mes listes
      </Link>

      <ListHeader list={list} canEdit={canEdit} onSave={(changes) => run(() => updateList(list.id, changes))} />

      <p className="muted">
        De {personName(list.owner)} · {VISIBILITY_LABELS[list.visibility]} · {done}/{list.items.length}{' '}
        {list.items.length > 1 ? 'articles cochés' : 'article coché'}
      </p>
      {!canEdit && (
        <p className="notice">Lecture seule : seul le propriétaire de la liste peut la modifier.</p>
      )}
      {error && <p className="error">{error}</p>}

      <div className="card">
        {list.items.length === 0 ? (
          <p className="muted">Liste vide. Ajoute un article ou une recette ci-dessous.</p>
        ) : (
          <ul className="items">
            {list.items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                canEdit={canEdit}
                onToggle={() => toggleItem(item)}
                onQuantity={(quantity) => run(() => updateItem(list.id, item.id, { quantity }))}
                onDelete={() => run(() => deleteItem(list.id, item.id))}
              />
            ))}
          </ul>
        )}
      </div>

      {canEdit && (
        <>
          <AddItemForm onAdd={(values) => run(() => addItem(list.id, values))} />
          <AddRecipeForm onAdd={(recipeId) => run(() => addRecipeToList(list.id, recipeId))} />
          <SharePanel
            list={list}
            onShare={(email) => run(() => shareList(list.id, email))}
            onUnshare={(userId) => run(() => unshareList(list.id, userId))}
          />
          <div className="danger-zone">
            <button type="button" className="danger" onClick={handleDeleteList}>
              Supprimer la liste
            </button>
          </div>
        </>
      )}
    </section>
  )
}

function ListHeader({ list, canEdit, onSave }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(list.name)

  if (!canEdit) return <h1>{list.name}</h1>

  if (!editing) {
    return (
      <div className="page-title">
        <h1>{list.name}</h1>
        <div className="actions">
          <select
            aria-label="Visibilité"
            value={list.visibility}
            onChange={(e) => onSave({ visibility: e.target.value })}
          >
            <option value="private">Privée</option>
            <option value="shared">Partagée</option>
            <option value="public">Publique</option>
          </select>
          <button type="button" className="secondary" onClick={() => setEditing(true)}>
            Renommer
          </button>
        </div>
      </div>
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) return
    if (await onSave({ name: name.trim() })) setEditing(false)
  }

  return (
    <form className="page-title" onSubmit={handleSubmit}>
      <input aria-label="Nom de la liste" value={name} onChange={(e) => setName(e.target.value)} maxLength={255} autoFocus />
      <div className="actions">
        <button type="submit">Enregistrer</button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setName(list.name)
            setEditing(false)
          }}
        >
          Annuler
        </button>
      </div>
    </form>
  )
}

function ItemRow({ item, canEdit, onToggle, onQuantity, onDelete }) {
  const [draft, setDraft] = useState(null)
  const { name, unit } = item.ingredient
  const inputId = `item-${item.id}`

  function commitQuantity() {
    const value = Number(draft)
    if (draft !== null && value > 0 && value <= MAX_QUANTITY && value !== Number(item.quantity)) {
      onQuantity(value)
    }
    setDraft(null)
  }

  return (
    <li className={item.checked ? 'item checked' : 'item'}>
      <input id={inputId} type="checkbox" checked={item.checked} disabled={!canEdit} onChange={onToggle} />
      <label htmlFor={inputId} className="item-name">
        {name}
      </label>
      {canEdit ? (
        <span className="item-qty">
          <input
            type="number"
            min="0.01"
            max={MAX_QUANTITY}
            step="any"
            aria-label={`Quantité de ${name}`}
            value={draft ?? Number(item.quantity)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitQuantity}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {unit}
        </span>
      ) : (
        <span className="item-qty">
          {formatQuantity(item.quantity)} {unit}
        </span>
      )}
      {canEdit && (
        <button type="button" className="link danger" aria-label={`Retirer ${name}`} onClick={onDelete}>
          Retirer
        </button>
      )}
    </li>
  )
}

function AddItemForm({ onAdd }) {
  const [ingredients, setIngredients] = useState([])
  const [ingredientId, setIngredientId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchIngredients()
      .then(setIngredients)
      .catch((err) => setError(err.message))
  }, [])

  const unit = ingredients.find((i) => i.id === Number(ingredientId))?.unit

  async function handleSubmit(event) {
    event.preventDefault()
    const value = Number(quantity)
    if (!ingredientId) return setError('Choisis un ingrédient.')
    if (!(value > 0 && value <= MAX_QUANTITY)) {
      return setError(`La quantité doit être comprise entre 0 et ${MAX_QUANTITY}.`)
    }
    setError('')
    if (await onAdd({ ingredient_id: Number(ingredientId), quantity: value })) {
      setIngredientId('')
      setQuantity('')
    }
  }

  return (
    <form className="card form-row" onSubmit={handleSubmit}>
      <label>
        Ajouter un article
        <select value={ingredientId} onChange={(e) => setIngredientId(e.target.value)}>
          <option value="">Choisir un ingrédient…</option>
          {ingredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.id}>
              {ingredient.name} ({ingredient.unit})
            </option>
          ))}
        </select>
      </label>
      <label>
        Quantité{unit ? ` (${unit})` : ''}
        <input
          type="number"
          min="0.01"
          max={MAX_QUANTITY}
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </label>
      <button type="submit">Ajouter</button>
      {error && <p className="error">{error}</p>}
      <p className="muted hint">Si l'ingrédient est déjà dans la liste, les quantités s'additionnent.</p>
    </form>
  )
}

function AddRecipeForm({ onAdd }) {
  const [recipes, setRecipes] = useState([])
  const [recipeId, setRecipeId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!recipeId) return setError('Choisis une recette.')
    setError('')
    if (await onAdd(Number(recipeId))) setRecipeId('')
  }

  return (
    <form className="card form-row" onSubmit={handleSubmit}>
      <label>
        Ajouter tous les ingrédients d'une recette
        <select value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
          <option value="">Choisir une recette…</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {recipe.title}
            </option>
          ))}
        </select>
      </label>
      <button type="submit">Ajouter la recette</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

function SharePanel({ list, onShare, onUnshare }) {
  const [email, setEmail] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) return
    if (await onShare(email.trim())) setEmail('')
  }

  return (
    <div className="card">
      <h2>Partage</h2>
      {list.sharedWith.length === 0 ? (
        <p className="muted">Cette liste n'est partagée avec personne.</p>
      ) : (
        <ul className="shares">
          {list.sharedWith.map((user) => (
            <li key={user.id}>
              {personName(user)} <span className="muted">({user.email})</span>
              <button type="button" className="link danger" onClick={() => onUnshare(user.id)}>
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="form-row" onSubmit={handleSubmit}>
        <label>
          Partager avec (email)
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="bob@recettes.test"
          />
        </label>
        <button type="submit">Partager</button>
      </form>
      <p className="muted hint">
        Les personnes avec qui la liste est partagée peuvent la lire, pas la modifier.
      </p>
    </div>
  )
}
