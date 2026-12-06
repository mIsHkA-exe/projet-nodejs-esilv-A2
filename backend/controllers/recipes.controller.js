import {Op} from "sequelize";
import {connection, Recipe, Ingredient, RecipeIngredient, RecipeShare, User} from "../models/associations.js";
import canAccess from "../utils/canAccess.js";

const recipeIncludes= [
    {model: User, as: "author", attributes: ["id", "nom", "prenom"]},
    {model: Ingredient, as: "ingredients", through: {attributes: ["quantity"]}}
];

//?search=crepes&visibility=public&onlyMine=true&sort=-createdAt&page=1&itemsPerPage=10
export async function listRecipes(req, res) {
    const {page, itemsPerPage= 10, sort, search, visibility, onlyMine, onlyShared}= req.query;
    const filters= {};
    const otherParams= {};

    if (search) {
        filters.title= {[Op.iLike]: `%${search}%`};
    }
    if (visibility) {
        filters.visibility= visibility;
    }
    if (onlyMine === "true") {
        filters.user_id= req.user.id;
    }

    //un utilisateur voit ses recettes, les publiques et celles partagées avec lui (l'admin voit tout)
    if (onlyShared === "true") {
        const shares= await RecipeShare.findAll({where: {user_id: req.user.id}});
        filters.id= shares.map(share => share.recipe_id);
        filters.user_id= {[Op.ne]: req.user.id};
    } else if (req.user.role !== "admin") {
        const shares= await RecipeShare.findAll({where: {user_id: req.user.id}});
        filters[Op.or]= [
            {user_id: req.user.id},
            {visibility: "public"},
            {visibility: "shared", id: shares.map(share => share.recipe_id)}
        ];
    }

    if (page) {
        otherParams.offset= (page-1)*itemsPerPage;
        otherParams.limit= itemsPerPage;
    }
    if (sort) {
        const direction= sort.startsWith("-") ? "DESC":"ASC";
        const key= sort.startsWith("-") ? sort.slice(1):sort;

        if (["title", "servings", "visibility", "createdAt"].includes(key)) {
            otherParams.order= [[key, direction]];
        }
    }

    const recipes= await Recipe.findAll({
        where: filters,
        include: recipeIncludes,
        ...otherParams
    });

    res.json(recipes);
}

//body: {title, instructions, servings, visibility, ingredients: [{ingredient_id, quantity}]}
export async function createRecipe(req, res) {
    const {title, instructions, servings, visibility, ingredients= []}= req.body;

    if (!Array.isArray(ingredients) || ingredients.some(item => !item.ingredient_id || !(Number(item.quantity) >= 0) || item.quantity === "")) {
        return res.status(422).json({ingredients: ["Chaque ingrédient doit avoir un ingredient_id et une quantité"]});
    }

    const t= await connection.transaction();

    try {
        //l'auteur est toujours l'utilisateur connecté
        const recipe= await Recipe.create({
            title, instructions, servings, visibility,
            user_id: req.user.id
        }, {transaction: t});

        await RecipeIngredient.bulkCreate(
            ingredients.map(item => ({
                recipe_id: recipe.id,
                ingredient_id: item.ingredient_id,
                quantity: item.quantity
            })),
            {transaction: t}
        );

        await t.commit();

        const createdRecipe= await Recipe.findByPk(recipe.id, {include: recipeIncludes});
        res.status(201).json(createdRecipe);
    } catch (error) {
        if (!t.finished) await t.rollback();
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            const errors= {};
            for (const item of error.errors) {
                errors[item.path]= [...(errors[item.path] ?? []), item.message];
            }
            res.status(422).json(errors);
        } else if (error.name === "SequelizeForeignKeyConstraintError") {
            res.status(422).json({ingredients: ["Ingrédient inconnu"]});
        } else {
            console.error(error);
            res.status(500).json({ message: "Erreur serveur" });
        }
    }
}

export async function getRecipe(req, res) {
    const id= req.params.id;
    const recipe= await Recipe.findByPk(id, {include: recipeIncludes});

    if (!recipe) return res.status(404).json({ message: "Ressource introuvable" });
    if (!(await canAccess(req.user, recipe, "read"))) return res.status(403).json({ message: "Accès refusé" });

    const result= recipe.toJSON();
    if (await canAccess(req.user, recipe, "write")) {
        result.sharedWith= await recipe.getSharedWith({
            attributes: ["id", "nom", "prenom"],
            joinTableAttributes: []
        });
    }

    res.json(result);
}

//seul le propriétaire ou l'admin peut modifié, si ingredients est envoyé, la liste est remplacé
export async function updateRecipe(req, res) {
    const id= req.params.id;
    const {title, instructions, servings, visibility, ingredients}= req.body;

    if (ingredients !== undefined && (!Array.isArray(ingredients) || ingredients.some(item => !item.ingredient_id || !(Number(item.quantity) >= 0) || item.quantity === ""))) {
        return res.status(422).json({ingredients: ["Chaque ingrédient doit avoir un ingredient_id et une quantité"]});
    }

    const recipe= await Recipe.findByPk(id);
    if (!recipe) return res.status(404).json({ message: "Ressource introuvable" });
    if (!(await canAccess(req.user, recipe, "write"))) return res.status(403).json({ message: "Accès refusé" });

    const t= await connection.transaction();

    try {
        await recipe.update({title, instructions, servings, visibility}, {transaction: t});

        if (ingredients !== undefined) {
            await RecipeIngredient.destroy({where: {recipe_id: id}, transaction: t});
            await RecipeIngredient.bulkCreate(
                ingredients.map(item => ({
                    recipe_id: id,
                    ingredient_id: item.ingredient_id,
                    quantity: item.quantity
                })),
                {transaction: t}
            );
        }

        await t.commit();

        const updatedRecipe= await Recipe.findByPk(id, {include: recipeIncludes});
        res.json(updatedRecipe);
    } catch (error) {
        if (!t.finished) await t.rollback();
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            const errors= {};
            for (const item of error.errors) {
                errors[item.path]= [...(errors[item.path] ?? []), item.message];
            }
            res.status(422).json(errors);
        } else if (error.name === "SequelizeForeignKeyConstraintError") {
            res.status(422).json({ingredients: ["Ingrédient inconnu"]});
        } else {
            console.error(error);
            res.status(500).json({ message: "Erreur serveur" });
        }
    }
}

export async function deleteRecipe(req, res) {
    const id= req.params.id;

    try {
        const recipe= await Recipe.findByPk(id);
        if (!recipe) return res.status(404).json({ message: "Ressource introuvable" });
        if (!(await canAccess(req.user, recipe, "write"))) return res.status(403).json({ message: "Accès refusé" });

        //les lignes d'ingrédients et de partage partent avec elle (ON DELETE CASCADE)
        await recipe.destroy();
        res.sendStatus(204);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
}

//body: {user_id}
//?q=alice martin  => 5 résultats maximum, id + nom + prénom seulement (jamais l'email)
export async function searchUsers(req, res) {
    const q= String(req.query.q ?? "").trim();

    if (q.length < 2) return res.status(422).json({q: ["Tape au moins 2 caractères"]});

    //chaque mot doit se retrouver dans le nom ou le prénom ; on protège les caractères % et _
    const conditions= q.split(/\s+/).map((word) => {
        const pattern= `%${word.replace(/[\\%_]/g, "\\$&")}%`;
        return {[Op.or]: [{nom: {[Op.iLike]: pattern}}, {prenom: {[Op.iLike]: pattern}}]};
    });

    try {
        const users= await User.findAll({
            where: {
                id: {[Op.ne]: req.user.id},
                role: {[Op.ne]: "admin"},
                [Op.and]: conditions
            },
            attributes: ["id", "nom", "prenom"],
            order: [["nom", "ASC"], ["prenom", "ASC"]],
            limit: 5
        });

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
}

export async function shareRecipe(req, res) {
    const id= req.params.id;
    const {user_id}= req.body;

    const recipe= await Recipe.findByPk(id);
    if (!recipe) return res.status(404).json({ message: "Ressource introuvable" });
    if (!(await canAccess(req.user, recipe, "write"))) return res.status(403).json({ message: "Accès refusé" });

    if (!Number.isInteger(user_id)) return res.status(422).json({user_id: ["user_id est obligatoire"]});
    if (user_id === recipe.user_id) return res.status(422).json({user_id: ["La recette appartient déjà à cet utilisateur"]});

    try {
        const target= await User.findByPk(user_id);
        if (target?.role === "admin") return res.status(422).json({user_id: ["Inutile de partager avec un admin"]});

        const share= await RecipeShare.create({recipe_id: id, user_id});

        //une recette privée devient "shared", sinon le partage ne servirait à rien
        if (recipe.visibility === "private") {
            await recipe.update({visibility: "shared"});
        }

        res.status(201).json(share);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            res.status(422).json({user_id: ["Recette déjà partagée avec cet utilisateur"]});
        } else if (error.name === "SequelizeForeignKeyConstraintError") {
            res.status(404).json({user_id: ["Utilisateur introuvable"]});
        } else {
            console.error(error);
            res.status(500).json({ message: "Erreur serveur" });
        }
    }
}

export async function unshareRecipe(req, res) {
    const {id, userId}= req.params;

    if (Number.isNaN(Number(userId))) return res.status(404).json({ message: "Ressource introuvable" });

    try {
        const recipe= await Recipe.findByPk(id);
        if (!recipe) return res.status(404).json({ message: "Ressource introuvable" });
        if (!(await canAccess(req.user, recipe, "write"))) return res.status(403).json({ message: "Accès refusé" });

        const nbDeleted= await RecipeShare.destroy({
            where: {recipe_id: id, user_id: userId}
        });

        if (!nbDeleted) return res.status(404).json({ message: "Ressource introuvable" });
        res.sendStatus(204);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
}
