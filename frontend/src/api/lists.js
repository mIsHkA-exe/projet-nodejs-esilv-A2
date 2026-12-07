// Appels du domaine « listes de courses » (Dev 3) + lectures des autres domaines.
import { api } from './client.js'

export function fetchLists({ search = '', onlyMine = false } = {}) {
  const params = new URLSearchParams({ sort: '-createdAt' })
  if (search) params.set('search', search)
  if (onlyMine) params.set('onlyMine', 'true')
  return api.get(`/lists?${params}`)
}

export const fetchList = (id) => api.get(`/lists/${id}`)

export const createList = ({ name, visibility }) =>
  api.post('/lists', { name, visibility })

export const updateList = (id, changes) =>
  api.patch(`/lists/${id}`, changes)

export const deleteList = (id) => api.delete(`/lists/${id}`)

export const generateList = ({ name, visibility, recipes }) =>
  api.post('/lists/generate', { name, visibility, recipes })

export const addItem = (listId, { ingredient_id, quantity }) =>
  api.post(`/lists/${listId}/items`, { ingredient_id, quantity })

export const updateItem = (listId, itemId, changes) =>
  api.patch(`/lists/${listId}/items/${itemId}`, changes)

export const deleteItem = (listId, itemId) =>
  api.delete(`/lists/${listId}/items/${itemId}`)

export const addRecipeToList = (listId, recipeId) =>
  api.post(`/lists/${listId}/recipes`, { recipe_id: recipeId })

export const shareList = (listId, email) =>
  api.post(`/lists/${listId}/share`, { email })

export const unshareList = (listId, userId) =>
  api.delete(`/lists/${listId}/share/${userId}`)

// Routes des Dev 1 et Dev 2, utilisées en lecture seulement.
export const fetchIngredients = () => api.get('/ingredients?sort=name')
export const fetchRecipes = () => api.get('/recipes?sort=title')

export const VISIBILITY_LABELS = {
  private: 'Privée',
  public: 'Publique',
  shared: 'Partagée',
}

const quantityFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

// Les DECIMAL arrivent en texte depuis PostgreSQL : Number() avant d'afficher.
export const formatQuantity = (quantity) => quantityFormat.format(Number(quantity))
