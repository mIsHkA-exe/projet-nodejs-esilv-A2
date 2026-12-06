import { Link } from "react-router-dom";
import { LABELS_VISIBILITY } from "../utils/labels";
import ActionButton from "./ActionButton";

export default function RecipeCard({ recipe }) {
    const auteur= recipe.author
        ? `${recipe.author.prenom || ""} ${recipe.author.nom || ""}`.trim() || recipe.author.email
        : "Inconnu";

    return <article className="carte">
        <h3>{recipe.title}</h3>
        <p><strong>Visibilité :</strong> {LABELS_VISIBILITY[recipe.visibility] || recipe.visibility}</p>
        <p><strong>Portions :</strong> {recipe.servings} personne(s)</p>
        <p><strong>Auteur :</strong> {auteur}</p>
        <ActionButton
            component={Link}
            to={`/recipes/${recipe.id}`}
            content="Voir la recette"
        />
    </article>;
}