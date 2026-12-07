// Bouton « Ajouter à ma liste » à placer sur la page d'une recette (Dev 2) :
//   <AddToListButton recipeId={recipe.id} recipeTitle={recipe.title} />
// Ajoute tous les ingrédients de la recette à une de mes listes, ou crée une
// nouvelle liste à partir de la recette.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { addRecipeToList, fetchLists, generateList } from '../../api/lists.js'

const NEW_LIST = 'new'

export default function AddToListButton({ recipeId, recipeTitle }) {
  const [open, setOpen] = useState(false)
  const [lists, setLists] = useState(null)
  const [target, setTarget] = useState(NEW_LIST)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleOpen() {
    setOpen(true)
    setMessage(null)
    try {
      // Seules mes listes : on ne peut pas écrire dans celle d'un autre.
      const mine = await fetchLists({ onlyMine: true })
      setLists(mine)
      if (mine.length > 0) setTarget(String(mine[0].id))
    } catch (err) {
      setMessage({ error: true, text: err.message })
    }
  }

  async function handleAdd() {
    setBusy(true)
    setMessage(null)
    try {
      if (target === NEW_LIST) {
        const list = await generateList({
          name: recipeTitle ? `Courses : ${recipeTitle}` : undefined,
          recipes: [recipeId],
        })
        setMessage({ text: 'Nouvelle liste créée.', listId: list.id })
      } else {
        await addRecipeToList(Number(target), recipeId)
        setMessage({ text: 'Ingrédients ajoutés.', listId: Number(target) })
      }
      setOpen(false)
    } catch (err) {
      setMessage({ error: true, text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="add-to-list">
      {!open ? (
        <button type="button" className="secondary small" onClick={handleOpen}>
          Ajouter à ma liste
        </button>
      ) : (
        <span className="add-to-list-picker">
          <select
            aria-label="Liste de destination"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            disabled={lists === null}
          >
            {lists?.map((list) => (
              <option key={list.id} value={list.id}>
                {list.name}
              </option>
            ))}
            <option value={NEW_LIST}>+ Nouvelle liste</option>
          </select>
          <button type="button" className="small" onClick={handleAdd} disabled={busy || lists === null}>
            Ajouter
          </button>
          <button type="button" className="link small" onClick={() => setOpen(false)}>
            Annuler
          </button>
        </span>
      )}
      {message && (
        <span className={message.error ? 'error small' : 'success small'}>
          {message.text}{' '}
          {message.listId && <Link to={`/lists/${message.listId}`}>Voir la liste</Link>}
        </span>
      )}
    </span>
  )
}
