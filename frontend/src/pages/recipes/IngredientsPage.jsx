import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    createIngredient,
    deleteIngredient,
    getIngredients,
    updateIngredient
} from "../../api/ingredients";
import { useAuth } from "../../context/useAuth";
import ActionButton from "../../components/ActionButton";

export default function IngredientsPage() {
    const { isAdmin }= useAuth();
    const [ingredients, setIngredients]= useState();
    const [editMode, setEditMode]= useState(null);
    const [newName, setNewName]= useState("");
    const [newUnit, setNewUnit]= useState("");
    const [error, setError]= useState("");
    const [success, setSuccess]= useState("");

    useEffect(() => {
        getIngredients()
            .then((data) => {
                setError("");
                setIngredients(data);
            })
            .catch((err) => {
                setError(err.message);
                setIngredients([]);
            });
    }, []);

    function handleAdd(event) {
        event.preventDefault();
        setError("");
        setSuccess("");
        createIngredient({ name: newName, unit: newUnit })
            .then((created) => {
                setIngredients((old) => [created, ...old]);
                setNewName("");
                setNewUnit("");
                setSuccess("Ingrédient ajouté.");
            })
            .catch((err) => setError(err.message));
    }

    function handleDelete(id) {
        setError("");
        setSuccess("");
        deleteIngredient(id)
            .then(() => {
                setIngredients((old) => old.filter((item) => item.id !== id));
                setSuccess("Ingrédient supprimé.");
            })
            .catch((err) => setError(err.message));
    }

    function handleEdit() {
        setError("");
        setSuccess("");
        updateIngredient(editMode.id, { name: editMode.name, unit: editMode.unit })
            .then((updated) => {
                setIngredients((old) =>
                    old.map((item) => (item.id === updated.id ? { ...updated } : item))
                );
                setEditMode(null);
                setSuccess("Ingrédient modifié.");
            })
            .catch((err) => setError(err.message));
    }

    function handleChange(event) {
        const key= event.currentTarget.name;
        const value= event.currentTarget.value;
        setEditMode({
            ...(editMode || {}),
            [key]: value
        });
    }

    if (ingredients === undefined) {
        return <p>Chargement...</p>;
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
        <h1>Catalogue des ingrédients</h1>

        {error && <p className="erreur">{error}</p>}
        {success && <p className="succes">{success}</p>}

        {isAdmin && (
            <form onSubmit={handleAdd} className="carte">
                <label>
                    Nom
                    <input
                        type="text"
                        placeholder="Nom (ex: Farine)"
                        value={newName}
                        onChange={(e) => setNewName(e.currentTarget.value)}
                        required
                    />
                </label>
                <label>
                    Unité
                    <input
                        type="text"
                        placeholder="Unité (ex: g, ml)"
                        value={newUnit}
                        onChange={(e) => setNewUnit(e.currentTarget.value)}
                        required
                    />
                </label>
                <ActionButton type="submit" content="Ajouter" />
            </form>
        )}

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>Unité</th>
                    {isAdmin && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {ingredients.length === 0 && (
                    <tr>
                        <td colSpan={isAdmin ? 4 : 3}>Aucun ingrédient</td>
                    </tr>
                )}
                {ingredients.map((item) => (
                    <Fragment key={item.id}>
                        <tr>
                            <td>{item.id}</td>
                            <td>{item.name}</td>
                            <td>{item.unit}</td>
                            {isAdmin && (
                                <td>
                                    <ActionButton
                                        variant="danger"
                                        content="Supprimer"
                                        handleClick={() => handleDelete(item.id)}
                                    />{" "}
                                    {editMode?.id !== item.id ? (
                                        <ActionButton
                                            variant="secondaire"
                                            content="Modifier"
                                            handleClick={() => setEditMode(item)}
                                        />
                                    ) : (
                                        <ActionButton
                                            variant="secondaire"
                                            content="Annuler"
                                            handleClick={() => setEditMode(null)}
                                        />
                                    )}
                                </td>
                            )}
                        </tr>

                        {isAdmin && editMode?.id === item.id && (
                            <tr>
                                <td>{editMode.id}</td>
                                <td>
                                    <input name="name" value={editMode.name} onChange={handleChange} />
                                </td>
                                <td>
                                    <input name="unit" value={editMode.unit} onChange={handleChange} />
                                </td>
                                <td>
                                    <ActionButton content="Enregistrer" handleClick={handleEdit} />
                                </td>
                            </tr>
                        )}
                    </Fragment>
                ))}
            </tbody>
        </table>
    </div>;
}