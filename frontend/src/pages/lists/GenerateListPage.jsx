// Générer une liste à partir de plusieurs recettes : le back additionne les
// quantités des ingrédients communs.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchRecipes, generateList } from '../../api/lists.js'
import AddToListButton from '../../components/lists/AddToListButton.jsx'

export default function GenerateListPage({ navigate }) {
  const [recipes, setRecipes] = useState(null)
  const [selected, setSelected] = useState([])
  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
  }, [])

  function toggle(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (selected.length === 0) return setError('Choisis au moins une recette.')
    setBusy(true)
    setError('')
    try {
      const list = await generateList({
        name: name.trim() || undefined,
        visibility,
        recipes: selected,
      })
      navigate(`/lists/${list.id}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section>
      <Link to="/lists" className="back">
        ← Mes listes
      </Link>
      <h1>Générer une liste depuis des recettes</h1>
      <p className="muted">
        Coche les recettes : les ingrédients communs sont regroupés et leurs quantités additionnées.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="card">
          {recipes === null && !error && <p className="muted">Chargement des recettes…</p>}
          {recipes?.length === 0 && <p className="muted">Aucune recette visible pour le moment.</p>}
          <ul className="recipes">
            {recipes?.map((recipe) => (
              <li key={recipe.id}>
                <label className="inline">
                  <input
                    type="checkbox"
                    checked={selected.includes(recipe.id)}
                    onChange={() => toggle(recipe.id)}
                  />
                  <strong>{recipe.title}</strong>
                  <span className="muted">
                    {recipe.servings ? `${recipe.servings} pers. · ` : ''}
                    {recipe.ingredients?.length ?? 0} ingrédients
                  </span>
                </label>
                <AddToListButton recipeId={recipe.id} recipeTitle={recipe.title} />
              </li>
            ))}
          </ul>
        </div>

        <div className="card form-row">
          <label>
            Nom de la liste
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Liste générée"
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
          <button type="submit" disabled={busy || selected.length === 0}>
            {busy
              ? 'Génération…'
              : `Générer (${selected.length} recette${selected.length > 1 ? 's' : ''})`}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>
    </section>
  )
}
