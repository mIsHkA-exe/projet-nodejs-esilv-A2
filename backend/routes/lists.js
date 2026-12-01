import {Router} from "express";
import {Op} from "sequelize";
import {connection, ShoppingList, ListItem, ListShare, Ingredient, Recipe, User} from "../models/associations.js";
import isAuth from "../middlewares/isAuth.js";
import checkParams from "../middlewares/checkParams.js";
import loadList from "../middlewares/loadList.js";
import canAccess from "../utils/canAcces.js";
import sendError from "../utils/sendError.js";
import {MAX_QUANTITY, isValidId, isValidQuantity} from "../utils/validators.js";
import {addToList, ingredientsOfRecipes} from "../utils/shoppingList.js";

const router= new Router();

const ownerInclude= {model: User, as: "owner", attributes: ["id", "email", "nom", "prenom"]};
const itemsInclude= {model: ListItem, as: "items", include: [{model: Ingredient, as: "ingredient"}]};
const VISIBILITIES= ["private", "public", "shared"];
const MAX_PER_PAGE= 50;


router.get('', isAuth, async (req, res) => {
    const {page, itemsPerPage= 10, sort, search, onlyMine}= req.query;
    const filters= {};
    const otherParams= {};

    if (typeof search === "string" && search) {
        filters.name= {[Op.iLike]: `%${search}%`};
    }
    if (onlyMine === "true") {
        filters.user_id= req.user.id;
    }
    if (req.user.role !== "admin") {
        const shares= await ListShare.findAll({where: {user_id: req.user.id}});
        filters[Op.or]= [
            {user_id: req.user.id},
            {visibility: "public"},
            {visibility: "shared", id: shares.map(share => share.list_id)}
        ];
    }

    if (page) {
        const pageNumber= Number(page);
        const limit= Math.min(Number(itemsPerPage), MAX_PER_PAGE);

        if (!Number.isInteger(pageNumber) || pageNumber < 1 || !Number.isInteger(limit) || limit < 1) {
            return res.status(422).json({page: ["page et itemsPerPage doivent être des entiers positifs"]});
        }
        otherParams.offset= (pageNumber-1)*limit;
        otherParams.limit= limit;
    }
    if (typeof sort === "string") {
        const direction= sort.startsWith("-") ? "DESC":"ASC";
        const key= sort.startsWith("-") ? sort.slice(1):sort;

        if (["name", "visibility", "createdAt"].includes(key)) {
            otherParams.order= [[key, direction]];
        }
    }

    const lists= await ShoppingList.findAll({
        where: filters,
        include: [ownerInclude, {model: ListItem, as: "items", attributes: ["id", "checked"]}],
        ...otherParams
    });

    res.json(lists);
});


router.post('', isAuth, async (req, res) => {
    const {name, visibility}= req.body;

    if (visibility !== undefined && !VISIBILITIES.includes(visibility)) {
        return res.status(422).json({visibility: ["visibility doit être private, public ou shared"]});
    }

    try {
        const list= await ShoppingList.create({name, visibility, user_id: req.user.id});
        res.status(201).json(list);
    } catch (error) {
        sendError(error, res);
    }
});


router.post('/generate', isAuth, async (req, res) => {
    const {name, visibility, recipes}= req.body;

    if (!Array.isArray(recipes) || recipes.length === 0 || recipes.some(id => !Number.isInteger(id) || !isValidId(id))) {
        return res.status(422).json({recipes: ["Il faut au moins une recette"]});
    }
    if (visibility !== undefined && !VISIBILITIES.includes(visibility)) {
        return res.status(422).json({visibility: ["visibility doit être private, public ou shared"]});
    }

    const ids= [...new Set(recipes)];
    const found= await Recipe.findAll({where: {id: ids}});
    if (found.length !== ids.length) return res.sendStatus(404);

    for (const recipe of found) {
        if (!(await canAccess(req.user, recipe, "read"))) return res.sendStatus(403);
    }

    const lignes= await ingredientsOfRecipes(ids);
    const t= await connection.transaction();

    try {
        const list= await ShoppingList.create({
            name: name || "Liste générée",
            visibility,
            user_id: req.user.id
        }, {transaction: t});

        await addToList(list.id, lignes, t);
        await t.commit();

        const createdList= await ShoppingList.findByPk(list.id, {include: [ownerInclude, itemsInclude]});
        res.status(201).json(createdList);
    } catch (error) {
        if (!t.finished) await t.rollback();
        sendError(error, res);
    }
});


router.get('/:id', isAuth, checkParams, loadList("read"), async (req, res) => {
    const list= await ShoppingList.findByPk(req.list.id, {
        include: [ownerInclude, itemsInclude],
        order: [[{model: ListItem, as: "items"}, "id", "ASC"]]
    });
    const result= list.toJSON();

    if (await canAccess(req.user, req.list, "write")) {
        result.sharedWith= await req.list.getSharedWith({
            attributes: ["id", "email", "nom", "prenom"],
            joinTableAttributes: []
        });
    }
    res.json(result);
});


router.patch('/:id', isAuth, checkParams, loadList("write"), async (req, res) => {
    const {name, visibility}= req.body;

    if (visibility !== undefined && !VISIBILITIES.includes(visibility)) {
        return res.status(422).json({visibility: ["visibility doit être private, public ou shared"]});
    }

    try {
        await req.list.update({name, visibility});
        res.json(req.list);
    } catch (error) {
        sendError(error, res);
    }
});


router.delete('/:id', isAuth, checkParams, loadList("write"), async (req, res) => {
    await req.list.destroy();
    res.sendStatus(204);
});


router.post('/:id/items', isAuth, checkParams, loadList("write"), async (req, res) => {
    const {ingredient_id, quantity}= req.body;

    if (!Number.isInteger(ingredient_id) || !isValidId(ingredient_id) || !isValidQuantity(quantity)) {
        return res.status(422).json({items: [`ingredient_id et une quantité entre 0 et ${MAX_QUANTITY} sont obligatoires`]});
    }

    try {
        await addToList(req.list.id, [{ingredient_id, quantity: Number(quantity)}]);
        const updatedList= await ShoppingList.findByPk(req.list.id, {include: [ownerInclude, itemsInclude]});
        res.status(201).json(updatedList);
    } catch (error) {
        sendError(error, res);
    }
});


router.patch('/:id/items/:itemId', isAuth, checkParams, loadList("write"), async (req, res) => {
    const {checked, quantity}= req.body;

    if (checked !== undefined && typeof checked !== "boolean") {
        return res.status(422).json({checked: ["checked doit être true ou false"]});
    }
    if (quantity !== undefined && !isValidQuantity(quantity)) {
        return res.status(422).json({quantity: [`La quantité doit être entre 0 et ${MAX_QUANTITY}`]});
    }

    const item= await ListItem.findOne({where: {id: req.params.itemId, list_id: req.list.id}});
    if (!item) return res.sendStatus(404);

    try {
        await item.update({checked, quantity: quantity === undefined ? undefined:Number(quantity)});
        res.json(item);
    } catch (error) {
        sendError(error, res);
    }
});


router.delete('/:id/items/:itemId', isAuth, checkParams, loadList("write"), async (req, res) => {
    const nbDeleted= await ListItem.destroy({where: {id: req.params.itemId, list_id: req.list.id}});

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});


router.post('/:id/recipes', isAuth, checkParams, loadList("write"), async (req, res) => {
    const {recipe_id}= req.body;

    if (!Number.isInteger(recipe_id) || !isValidId(recipe_id)) {
        return res.status(422).json({recipe_id: ["recipe_id est obligatoire"]});
    }

    const recipe= await Recipe.findByPk(recipe_id);
    if (!recipe) return res.sendStatus(404);
    if (!(await canAccess(req.user, recipe, "read"))) return res.sendStatus(403);

    const lignes= await ingredientsOfRecipes([recipe_id]);
    const t= await connection.transaction();

    try {
        await addToList(req.list.id, lignes, t);
        await t.commit();

        const updatedList= await ShoppingList.findByPk(req.list.id, {include: [ownerInclude, itemsInclude]});
        res.json(updatedList);
    } catch (error) {
        if (!t.finished) await t.rollback();
        sendError(error, res);
    }
});


router.post('/:id/share', isAuth, checkParams, loadList("write"), async (req, res) => {
    const {email}= req.body;

    if (typeof email !== "string" || !email.trim()) {
        return res.status(422).json({email: ["email est obligatoire"]});
    }

    const user= await User.findOne({where: {email: email.toLowerCase().trim()}});
    if (!user) return res.status(404).json({email: ["Utilisateur introuvable"]});
    if (user.id === req.list.user_id) {
        return res.status(422).json({email: ["La liste appartient déjà à cet utilisateur"]});
    }

    try {
        const share= await ListShare.create({list_id: req.list.id, user_id: user.id});

        if (req.list.visibility === "private") {
            await req.list.update({visibility: "shared"});
        }
        res.status(201).json(share);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            res.status(422).json({email: ["Liste déjà partagée avec cet utilisateur"]});
        } else {
            console.error(error);
            res.sendStatus(500);
        }
    }
});


router.delete('/:id/share/:userId', isAuth, checkParams, loadList("write"), async (req, res) => {
    const nbDeleted= await ListShare.destroy({where: {list_id: req.list.id, user_id: req.params.userId}});

    if (!nbDeleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
