# Recettes et listes de courses

Application web de gestion de recettes, d'ingrédients et de listes de courses (Thème 2).

- **Back** : Node.js, Express 5, Sequelize 6, PostgreSQL, authentification JWT
- **Front** : React 19, Vite, React Router
- **Environnement** : Docker Compose (3 services : `database`, `backend`, `frontend`)

## Équipe

| Rôle | Domaine |
| --- | --- |
| Dev 1 | Authentification, rôles, administration, socle technique |
| Dev 2 | Recettes et ingrédients |
| Dev 3 | Listes de courses |

## Prérequis

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (sous Windows : avec le moteur WSL 2)
- Les ports **3000** et **5173** libres sur la machine

Node.js n'est pas nécessaire sur la machine : tout tourne dans les conteneurs.

## 1. Récupérer le projet

```bash
git clone https://github.com/mIsHkA-exe/projet-nodejs-esilv-A2.git
cd projet-nodejs-esilv-A2
git switch dev
```

## 2. Configurer les variables d'environnement

Deux fichiers `.env` sont nécessaires. Ils ne sont pas versionnés : on les crée à partir des exemples.

### À la racine du projet (back + base de données)

```bash
cp env.example .env
```

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `DB_USER` | Utilisateur PostgreSQL | `recettes` |
| `DB_PASSWD` | Mot de passe PostgreSQL | `motdepasse` |
| `DB_NAME` | Nom de la base | `recettes` |
| `JWT_SECRET` | Clé de signature des tokens (longue et aléatoire) | `une-longue-chaine-aleatoire` |
| `JWT_EXPIRES_IN` | Durée de validité d'un token | `1h` |
| `CORS_ORIGIN` | Adresse du front autorisée par le back | `http://localhost:5173` |

`DATABASE_URL` n'est pas à renseigner : `compose.yml` la construit à partir de `DB_USER`, `DB_PASSWD` et `DB_NAME`.

### Dans `frontend/`

```bash
cp frontend/.env.example frontend/.env
```

| Variable | Rôle | Valeur |
| --- | --- | --- |
| `VITE_API_URL` | Adresse de l'API appelée par le navigateur | `http://localhost:3000/api` |

## 3. Lancer les conteneurs

```bash
docker compose up -d
```

Au premier lancement, chaque conteneur exécute `npm ci` : compter une à deux minutes avant que le back et le front répondent. Pour suivre le démarrage :

```bash
docker compose logs -f backend frontend
```

Le back est prêt quand il affiche `Server is listening`, le front quand Vite affiche son adresse locale.

## 4. Créer et remplir la base de données

À faire une seule fois, après le premier lancement (ou après une réinitialisation) :

```bash
docker compose exec backend npx sequelize-cli db:migrate --config config/config.js
docker compose exec backend npx sequelize-cli db:seed:all --config config/config.js
```

Les migrations créent les tables, les seeders ajoutent des données de démonstration : comptes, ingrédients, recettes et une liste de courses.

## 5. Accéder à l'application

| Service | Adresse |
| --- | --- |
| Application (front) | http://localhost:5173 |
| API (back) | http://localhost:3000/api |
| État du back | http://localhost:3000/health |

### Comptes de démonstration

Mot de passe commun : `Password123!`

| Email | Rôle |
| --- | --- |
| `admin@recettes.test` | admin |
| `alice@recettes.test` | user |
| `bob@recettes.test` | user |

## Commandes utiles

| Action | Commande |
| --- | --- |
| Arrêter les conteneurs | `docker compose down` |
| Redémarrer un service | `docker compose restart backend` |
| Prendre en compte une modification de `.env` ou de `compose.yml` | `docker compose up -d` |
| Voir les logs | `docker compose logs -f backend` |
| Ouvrir un terminal dans le back | `docker compose exec backend sh` |
| Installer un paquet côté back | `docker compose exec backend npm install <paquet>` |
| Réinitialiser complètement la base | `docker compose down -v`, puis les étapes 3 et 4 |

`docker compose down -v` supprime le volume de la base : toutes les données sont perdues.

## Organisation du code

```text
backend/
  routes/        aiguillage des URL vers les contrôleurs (*.routes.js)
  controllers/   logique de chaque route (*.controller.js)
  middlewares/   isAuth, isAdmin, checkId, checkParams, loadList
  models/        modèles Sequelize et associations
  migrations/    création des tables
  seeders/       données de démonstration
  utils/         fonctions partagées (canAccess, sendError…)

frontend/src/
  api/           appels au back (client.js + un fichier par domaine)
  context/       authentification partagée (AuthProvider, useAuth)
  components/    composants réutilisables (Layout, ProtectedRoute…)
  pages/         une page par écran, un dossier par domaine
```

Toutes les réponses d'erreur de l'API sont en JSON, au format `{ "message": "..." }`.

## Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `password authentication failed` dans les logs du back | La base a été créée avec d'anciens identifiants | `docker compose down -v`, puis étapes 3 et 4 |
| `relation "users" does not exist` | Migrations pas exécutées | Étape 4 |
| Erreur **CORS** dans la console du navigateur | `CORS_ORIGIN` absent ou différent de `http://localhost:5173` | Corriger `.env`, puis `docker compose up -d` |
| La page du front ne s'affiche pas | Le front n'a pas fini son `npm ci` | Attendre et suivre `docker compose logs -f frontend` |
| `Failed to fetch` sur toutes les requêtes | `VITE_API_URL` absent, ou back arrêté | Vérifier `frontend/.env` et `docker compose ps` |
| Port déjà utilisé | Un autre programme occupe 3000 ou 5173 | Arrêter ce programme |
