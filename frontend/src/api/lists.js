// Appels du domaine « listes de courses » (Dev 3) + lectures des autres domaines.
import { apiFetch } from './client.js'

export function fetchLists({ search = '', onlyMine = false } = {}) {
  const params = new URLSearchParams({ sort: '-createdAt' })
  if (search) params.set('search', search)
  if (onlyMine) params.set('onlyMine', 'true')
  return apiFetch(`/lists?${params}`)
}

export const fetchList = (id) => apiFetch(`/lists/${id}`)

export const createList = ({ name, visibility }) =>
  apiFetch('/lists', { method: 'POST', body: { name, visibility } })

export const updateList = (id, changes) =>
  apiFetch(`/lists/${id}`, { method: 'PATCH', body: changes })

export const deleteList = (id) => apiFetch(`/lists/${id}`, { method: 'DELETE' })

export const generateList = ({ name, visibility, recipes }) =>
  apiFetch('/lists/generate', { method: 'POST', body: { name, visibility, recipes } })

export const addItem = (listId, { ingredient_id, quantity }) =>
  apiFetch(`/lists/${listId}/items`, { method: 'POST', body: { ingredient_id, quantity } })

export const updateItem = (listId, itemId, changes) =>
  apiFetch(`/lists/${listId}/items/${itemId}`, { method: 'PATCH', body: changes })

export const deleteItem = (listId, itemId) =>
  apiFetch(`/lists/${listId}/items/${itemId}`, { method: 'DELETE' })

export const addRecipeToList = (listId, recipeId) =>
  apiFetch(`/lists/${listId}/recipes`, { method: 'POST', body: { recipe_id: recipeId } })

export const shareList = (listId, email) =>
  apiFetch(`/lists/${listId}/share`, { method: 'POST', body: { email } })

export const unshareList = (listId, userId) =>
  apiFetch(`/lists/${listId}/share/${userId}`, { method: 'DELETE' })

// Routes des Dev 1 et Dev 2, utilisées en lecture seulement.
export const fetchIngredients = () => apiFetch('/ingredients?sort=name')
export const fetchRecipes = () => apiFetch('/recipes?sort=title')
export const login = (email, password) =>
  apiFetch('/auth/login', { method: 'POST', body: { email, password } })

export const VISIBILITY_LABELS = {
  private: 'Privée',
  public: 'Publique',
  shared: 'Partagée',
}

const quantityFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

// Les DECIMAL arrivent en texte depuis PostgreSQL : Number() avant d'afficher.
export const formatQuantity = (quantity) => quantityFormat.format(Number(quantity))
