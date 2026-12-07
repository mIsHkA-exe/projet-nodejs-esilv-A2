import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRecipes } from "../../api/recipes";
import RecipeCard from "../../components/RecipeCard";
import ActionButton from "../../components/ActionButton";

export default function RecipesList() {
    const [recipes, setRecipes]= useState();
    const [search, setSearch]= useState("");
    const [visibility, setVisibility]= useState("");
    const [onlyMine, setOnlyMine]= useState(false);
    const [onlyShared, setOnlyShared]= useState(false);
    const [sort, setSort]= useState("-createdAt");
    const [page, setPage]= useState(1);
    const [error, setError]= useState("");

    useEffect(() => {
        getRecipes({
            search,
            visibility,
            onlyMine: onlyMine ? "true" : "",
            onlyShared: onlyShared ? "true" : "",
            sort,
            page,
            itemsPerPage: 9
        })
            .then((data) => {
                setError("");
                setRecipes(data);
            })
            .catch((err) => {
                setError(err.message);
                setRecipes([]);
            });
    }, [search, visibility, onlyMine, onlyShared, sort, page]);

    function handleSearch(event) {
        setSearch(event.currentTarget.value);
        setPage(1);
    }

    return <div>
        <h1>Recettes</h1>
        <p>
            <ActionButton
                component={Link}
                to="/recipes/new"
                content="+ Nouvelle recette"
            />{" "}
            <ActionButton
                component={Link}
                to="/recipes/ingredients"
                variant="secondaire"
                content="Ingrédients"
            />
        </p>

        <form className="carte" onSubmit={(e) => e.preventDefault()}>
            <label>
                Recherche
                <input
                    type="text"
                    placeholder="Rechercher une recette..."
                    value={search}
                    onChange={handleSearch}
                />
            </label>

            <label>
                Visibilité
                <select
                    value={visibility}
                    onChange={(e) => {
                        setVisibility(e.currentTarget.value);
                        setPage(1);
                    }}
                >
                    <option value="">Toutes les visibilités</option>
                    <option value="public">Publiques</option>
                    <option value="shared">Partagées</option>
                    <option value="private">Privées</option>
                </select>
            </label>

            <label>
                Tri
                <select value={sort} onChange={(e) => setSort(e.currentTarget.value)}>
                    <option value="-createdAt">Plus récentes</option>
                    <option value="createdAt">Plus anciennes</option>
                    <option value="title">Titre (A-Z)</option>
                    <option value="-title">Titre (Z-A)</option>
                    <option value="servings">Portions</option>
                </select>
            </label>

            <label>
                <input
                    type="checkbox"
                    checked={onlyMine}
                    onChange={(e) => {
                        setOnlyMine(e.currentTarget.checked);
                        if (e.currentTarget.checked) setOnlyShared(false);
                        setPage(1);
                    }}
                />{" "}
                Mes recettes
            </label>

            <label>
                <input
                    type="checkbox"
                    checked={onlyShared}
                    onChange={(e) => {
                        setOnlyShared(e.currentTarget.checked);
                        if (e.currentTarget.checked) setOnlyMine(false);
                        setPage(1);
                    }}
                />{" "}
                Partagées avec moi
            </label>
        </form>

        {error && <p className="erreur">{error}</p>}

        {recipes === undefined ? (
            <p>Chargement...</p>
        ) : recipes.length === 0 ? (
            <p>Aucune recette trouvée.</p>
        ) : (
            <div className="grille">
                {recipes.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
            </div>
        )}

        <p>
            <ActionButton
                variant="secondaire"
                content="Précédent"
                disabled={page <= 1}
                handleClick={() => setPage((p) => p - 1)}
            />{" "}
            <span>Page {page}</span>{" "}
            <ActionButton
                variant="secondaire"
                content="Suivant"
                disabled={!recipes || recipes.length < 9}
                handleClick={() => setPage((p) => p + 1)}
            />
        </p>
    </div>;
}