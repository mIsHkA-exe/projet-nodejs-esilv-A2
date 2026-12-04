import { Op } from "sequelize";
import { Ingredient } from "../models/associations.js";

export async function listIngredients(req, res) {
    const { page, itemsPerPage= 10, sort, search, unit }= req.query;
    const filters= {};
    const otherParams= {};

    if (unit) {
        filters.unit= unit;
    }
    if (search) {
        filters.name= { [Op.iLike]: `%${search}%` };
    }
    if (page) {
        otherParams.offset= (page-1)*itemsPerPage;
        otherParams.limit= itemsPerPage;
    }
    if (sort) {
        const direction= sort.startsWith("-") ? "DESC":"ASC";
        const key= sort.startsWith("-") ? sort.slice(1):sort;

        if (["name", "unit", "createdAt"].includes(key)) {
            otherParams.order= [[key, direction]];
        }
    }
    const ingredients= await Ingredient.findAll({
        where: filters,
        ...otherParams
    });

    res.json(ingredients);
}

export async function createIngredient(req, res) {
    try {
        const {name, unit}= req.body;
        const ingredient= await Ingredient.create({name, unit});
        res.status(201).json(ingredient); //ok= crée
    } catch (error) {
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            res.status(422).json(error.errors.map(item => item.message));
        } else {
            console.error(error);
            res.status(500).json({ message: "Erreur serveur" }); //erreur serveur
        }
    }
}

export async function getIngredient(req, res) {
    const id= req.params.id;
    const ingredient= await Ingredient.findByPk(id);

    if (!ingredient) return res.status(404).json({ message: "Ressource introuvable" });
    res.status(200).json(ingredient);
}

//Seul l'admin peut modifier le contenu des champs
export async function updateIngredient(req, res) {
    const id= req.params.id;
    const {name, unit}= req.body;

    try {
        //le nombre de lignes modifiés en base par update n'est pas 
        //nécessaire d'où la première constante vide
        const [, [ingredient]]= await Ingredient.update({name, unit}, {
            where: { id },
            returning: true
        });

        if (!ingredient) return res.status(404).json({ message: "Ressource introuvable" });
        res.json(ingredient);
    } catch (error) {
        if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
            res.status(422).json(error.errors.map(item => item.message));
            //.errors dans le cas où nous avons plusieurs erreurs, sequelize les range dans un tableau
        } else {
            console.error(error);
            res.status(500).json({ message: "Erreur serveur" });
        }
    }
}

export async function deleteIngredient(req, res) {
    const id= req.params.id;

    try {
        const nbDeleted= await Ingredient.destroy({
            where: {id}
        });

        if (!nbDeleted) return res.status(404).json({ message: "Ressource introuvable" });
        res.sendStatus(204);
    } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") return res.status(409).json({ message: "Conflit" });
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
}
