// PROVISOIRE (Dev 3) : mini-routeur par hash (#/lists/3) pour avancer sans
// ajouter de dépendance. À remplacer par react-router quand l'équipe l'installe :
// les pages reçoivent juste `navigate` et un id, elles se rebranchent facilement.
import { useSyncExternalStore } from 'react'

function subscribe(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

const getPath = () => window.location.hash.slice(1) || '/lists'

export function useHashPath() {
  return useSyncExternalStore(subscribe, getPath)
}

export function navigate(path) {
  window.location.hash = path
}
