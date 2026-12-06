import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createRecipe, getRecipe, updateRecipe } from "../../api/recipes";
import { getIngredients } from "../../api/ingredients";
import ActionButton from "../../components/ActionButton";

export default function RecipeForm() {
    const { id }= useParams();
    const isEdit= Boolean(id);
    const navigate= useNavigate();

    const [catalog, setCatalog]= useState([]);
    const [title, setTitle]= useState("");
    const [instructions, setInstructions]= useState("");
    const [servings, setServings]= useState(2);
    const [visibility, setVisibility]= useState("private");
    const [rows, setRows]= useState([{ ingredient_id: "", quantity: 1 }]);
    const [loading, setLoading]= useState(isEdit);
    const [error, setError]= useState("");
    const [fieldErrors, setFieldErrors]= useState({});

    useEffect(() => {
        getIngredients()
            .then((data) => setCatalog(data))
            .catch((err) => setError(err.message));

        if (isEdit) {
            getRecipe(id)
                .then((recipe) => {
                    setTitle(recipe.title);
                    setInstructions(recipe.instructions);
                    setServings(recipe.servings);
                    setVisibility(recipe.visibility);
                    if (recipe.ingredients && recipe.ingredients.length > 0) {
                        setRows(
                            recipe.ingredients.map((ing) => ({
                                ingredient_id: ing.id || ing.ingredient_id,
                                quantity: Number(ing.RecipeIngredient?.quantity ?? ing.quantity ?? 1)
                            }))
                        );
                    }
                    setLoading(false);
                })
                .catch((err) => {
                    setError(err.message);
                    setLoading(false);
                });
        }
    }, [id, isEdit]);

    function handleRowChange(index, field, value) {
        setRows((oldRows) =>
            oldRows.map((row, i) => (i === index ? { ...row, [field]: value } : row))
        );
    }

    function handleAddRow() {
        setRows((oldRows) => [...oldRows, { ingredient_id: "", quantity: 1 }]);
    }

    function handleRemoveRow(index) {
        setRows((oldRows) => oldRows.filter((_, i) => i !== index));
    }

    function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setFieldErrors({});

        const invalidRow= rows.some((r) => !r.ingredient_id || r.quantity === "" || Number(r.quantity) <= 0);
        if (invalidRow) {
            setError("Chaque ligne d'ingrédient doit avoir un ingrédient sélectionné et une quantité valide.");
            return;
        }

        const payload= {
            title,
            instructions,
            servings: Number(servings),
            visibility,
            ingredients: rows.map((r) => ({
                ingredient_id: Number(r.ingredient_id),
                quantity: Number(r.quantity)
            }))
        };

        const action= isEdit ? updateRecipe(id, payload) : createRecipe(payload);

        action
            .then((saved) => navigate(`/recipes/${saved.id || id}`))
            .catch((err) => {
                setError(err.message);
                if (err.data && typeof err.data === "object") {
                    setFieldErrors(err.data);
                }
            });
    }

    if (loading) {
        return <p>Chargement...</p>;
    }

    return <div>
        <p>
            <ActionButton
                component={Link}
                to={isEdit ? `/recipes/${id}` : "/recipes"}
                variant="secondaire"
                content="← Annuler"
            />
        </p>

        <h1>{isEdit ? "Modifier la recette" : "Nouvelle recette"}</h1>

        {error && <p className="erreur">{error}</p>}

        <form onSubmit={handleSubmit} className="carte">
            <label>
                Titre
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.currentTarget.value)}
                    required
                />
            </label>
            {fieldErrors.title && <p className="erreur">{fieldErrors.title.join(", ")}</p>}

            <label>
                Portions
                <input
                    type="number"
                    min="1"
                    value={servings}
                    onChange={(e) => setServings(e.currentTarget.value)}
                    required
                />
            </label>
            {fieldErrors.servings && <p className="erreur">{fieldErrors.servings.join(", ")}</p>}

            <label>
                Visibilité
                <select value={visibility} onChange={(e) => setVisibility(e.currentTarget.value)}>
                    <option value="private">Privée</option>
                    <option value="shared">Partagée</option>
                    <option value="public">Publique</option>
                </select>
            </label>

            <fieldset>
                <legend>Ingrédients</legend>
                {rows.map((row, index) => (
                    <div key={index}>
                        <select
                            value={row.ingredient_id}
                            onChange={(e) => handleRowChange(index, "ingredient_id", e.currentTarget.value)}
                            required
                        >
                            <option value="">-- Choisir un ingrédient --</option>
                            {catalog.map((ing) => (
                                <option key={ing.id} value={ing.id}>
                                    {ing.name} ({ing.unit})
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            step="any"
                            min="0.1"
                            value={row.quantity}
                            onChange={(e) => handleRowChange(index, "quantity", e.currentTarget.value)}
                            required
                        />

                        {rows.length > 1 && (
                            <ActionButton
                                type="button"
                                variant="danger"
                                content="X"
                                handleClick={() => handleRemoveRow(index)}
                            />
                        )}
                    </div>
                ))}
                {fieldErrors.ingredients && <p className="erreur">{fieldErrors.ingredients.join(", ")}</p>}

                <p>
                    <ActionButton
                        type="button"
                        variant="secondaire"
                        content="+ Ajouter un ingrédient"
                        handleClick={handleAddRow}
                    />
                </p>
            </fieldset>

            <label>
                Instructions
                <textarea
                    rows="6"
                    value={instructions}
                    onChange={(e) => setInstructions(e.currentTarget.value)}
                    required
                />
            </label>
            {fieldErrors.instructions && <p className="erreur">{fieldErrors.instructions.join(", ")}</p>}

            <ActionButton
                type="submit"
                content={isEdit ? "Enregistrer les modifications" : "Créer la recette"}
            />
        </form>
    </div>;
}