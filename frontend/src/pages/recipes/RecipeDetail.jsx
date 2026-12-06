import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteRecipe, getRecipe, searchUsers, shareRecipe, unshareRecipe } from "../../api/recipes";
import { useAuth } from "../../context/useAuth";
import { LABELS_VISIBILITY } from "../../utils/labels";
import ActionButton from "../../components/ActionButton";

export default function RecipeDetail() {
    const { id }= useParams();
    const navigate= useNavigate();
    const { user, isAdmin }= useAuth();

    const [recipe, setRecipe]= useState();
    const [shareSearch, setShareSearch]= useState("");
    const [shareResults, setShareResults]= useState([]);
    const [error, setError]= useState("");
    const [success, setSuccess]= useState("");

    useEffect(() => {
        getRecipe(id)
            .then((data) => {
                setError("");
                setRecipe(data);
            })
            .catch((err) => setError(err.message));
    }, [id]);

    if (error && !recipe) {
        return <div>
            <p className="erreur">{error}</p>
            <ActionButton
                component={Link}
                to="/recipes"
                variant="secondaire"
                content="Retour"
            />
        </div>;
    }

    if (recipe === undefined) {
        return <p>Chargement...</p>;
    }

    const canEdit= isAdmin || user?.id === recipe.user_id;
    const auteur= recipe.author
        ? `${recipe.author.prenom || ""} ${recipe.author.nom || ""}`.trim()
        : "Inconnu";

    function handleDelete() {
        if (!window.confirm("Supprimer cette recette ?")) return;
        deleteRecipe(id)
            .then(() => navigate("/recipes"))
            .catch((err) => setError(err.message));
    }

    function handleSearch(event) {
        event.preventDefault();
        setError("");
        setSuccess("");
        if (shareSearch.trim().length < 2) return setError("Tape au moins 2 caractères");

        searchUsers(shareSearch.trim())
            .then((users) => {
                setShareResults(users);
                if (users.length === 0) setError("Aucun utilisateur trouvé.");
            })
            .catch((err) => setError(err.message));
    }

    function handleShare(targetUserId) {
        setError("");
        setSuccess("");
        shareRecipe(id, targetUserId)
            .then(() => getRecipe(id))
            .then((updated) => {
                setRecipe(updated);
                setShareResults([]);
                setShareSearch("");
                setSuccess("Recette partagée.");
            })
            .catch((err) => setError(err.message));
    }

    function handleUnshare(targetUserId) {
        setError("");
        setSuccess("");
        unshareRecipe(id, targetUserId)
            .then(() => getRecipe(id))
            .then((updated) => {
                setRecipe(updated);
                setSuccess("Partage retiré.");
            })
            .catch((err) => setError(err.message));
    }

    return <div>
        <p>
            <ActionButton
                component={Link}
                to="/recipes"
                variant="secondaire"
                content="← Retour"
            />
        </p>

        {error && <p className="erreur">{error}</p>}
        {success && <p className="succes">{success}</p>}

        <article className="carte">
            <h1>{recipe.title}</h1>

            {canEdit && (
                <p>
                    <ActionButton
                        component={Link}
                        to={`/recipes/${recipe.id}/edit`}
                        variant="secondaire"
                        content="Modifier"
                    />{" "}
                    <ActionButton
                        variant="danger"
                        content="Supprimer"
                        handleClick={handleDelete}
                    />
                </p>
            )}

            <p>
                <strong>Auteur :</strong> {auteur} | <strong>Portions :</strong> {recipe.servings} | <strong>Visibilité :</strong> {LABELS_VISIBILITY[recipe.visibility] || recipe.visibility}
            </p>

            <h3>Ingrédients</h3>
            {!recipe.ingredients || recipe.ingredients.length === 0 ? (
                <p>Aucun ingrédient.</p>
            ) : (
                <ul>
                    {recipe.ingredients.map((ing) => {
                        const qty= Number(ing.RecipeIngredient?.quantity ?? ing.quantity ?? 0);
                        return (
                            <li key={ing.id || ing.ingredient_id}>
                                {ing.name} : {qty} {ing.unit}
                            </li>
                        );
                    })}
                </ul>
            )}

            <h3>Instructions</h3>
            <p>{recipe.instructions}</p>
        </article>

        {canEdit && (
            <section className="carte">
                <h3>Partager la recette</h3>
                <form onSubmit={handleSearch}>
                    <label>
                        Rechercher un utilisateur
                        <input
                            type="text"
                            placeholder="Nom ou prénom"
                            value={shareSearch}
                            onChange={(e) => setShareSearch(e.currentTarget.value)}
                            required
                        />
                    </label>
                    <ActionButton type="submit" content="Rechercher" />
                </form>

                {shareResults.length > 0 && (
                    <ul>
                        {shareResults.map((u) => (
                            <li key={u.id}>
                                {u.prenom} {u.nom}{" "}
                                <ActionButton
                                    content="Partager"
                                    handleClick={() => handleShare(u.id)}
                                />
                            </li>
                        ))}
                    </ul>
                )}

                {recipe.sharedWith && recipe.sharedWith.length > 0 && (
                    <>
                        <h4>Partagée avec :</h4>
                        <ul>
                            {recipe.sharedWith.map((u) => (
                                <li key={u.id}>
                                    {u.prenom} {u.nom}{" "}
                                    <ActionButton
                                        variant="danger"
                                        content="Retirer"
                                        handleClick={() => handleUnshare(u.id)}
                                    />
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </section>
        )}
    </div>;
}