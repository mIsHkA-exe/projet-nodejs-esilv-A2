import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteRecipe, getRecipe, shareRecipe, unshareRecipe } from "../../api/recipes";
import { useAuth } from "../../context/useAuth";
import { LABELS_VISIBILITY } from "../../utils/labels";
import ActionButton from "../../components/ActionButton";

export default function RecipeDetail() {
    const { id }= useParams();
    const navigate= useNavigate();
    const { user, isAdmin }= useAuth();

    const [recipe, setRecipe]= useState();
    const [shareUserId, setShareUserId]= useState("");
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
        ? `${recipe.author.prenom || ""} ${recipe.author.nom || ""}`.trim() || recipe.author.email
        : "Inconnu";

    function handleDelete() {
        if (!window.confirm("Supprimer cette recette ?")) return;
        deleteRecipe(id)
            .then(() => navigate("/recipes"))
            .catch((err) => setError(err.message));
    }

    function handleShare(event) {
        event.preventDefault();
        setError("");
        setSuccess("");
        shareRecipe(id, Number(shareUserId))
            .then(() => getRecipe(id))
            .then((updated) => {
                setRecipe(updated);
                setShareUserId("");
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
                <form onSubmit={handleShare}>
                    <label>
                        ID utilisateur
                        <input
                            type="number"
                            min="1"
                            placeholder="ID utilisateur"
                            value={shareUserId}
                            onChange={(e) => setShareUserId(e.currentTarget.value)}
                            required
                        />
                    </label>
                    <ActionButton type="submit" content="Partager" />
                </form>

                {recipe.sharedWith && recipe.sharedWith.length > 0 && (
                    <>
                        <h4>Partagée avec :</h4>
                        <ul>
                            {recipe.sharedWith.map((u) => (
                                <li key={u.id}>
                                    {u.prenom} {u.nom} ({u.email}){" "}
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