import { Router } from "express";
import isAuth from "../middlewares/isAuth.js";
import isAdmin from "../middlewares/isAdmin.js";
import checkId from "../middlewares/checkId.js";
import { listIngredients, createIngredient, getIngredient, updateIngredient, deleteIngredient } from "../controllers/ingredients.controller.js";

const router= new Router();

router.get('', listIngredients);
router.post('', createIngredient);
router.get('/:id', checkId, getIngredient);
router.patch('/:id', isAuth, isAdmin, checkId, updateIngredient);
router.delete('/:id', isAuth, isAdmin, checkId, deleteIngredient);

export default router;
