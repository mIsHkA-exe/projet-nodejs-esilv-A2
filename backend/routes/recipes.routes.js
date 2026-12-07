import {Router} from "express";
import isAuth from "../middlewares/isAuth.js";
import checkId from "../middlewares/checkId.js";
import { listRecipes, createRecipe, getRecipe, updateRecipe, deleteRecipe, shareRecipe, unshareRecipe, searchUsers } from "../controllers/recipes.controller.js";

const router= new Router();

router.get('', isAuth, listRecipes);
router.get('/shareable-users', isAuth, searchUsers);
router.post('', isAuth, createRecipe);
router.get('/:id', isAuth, checkId, getRecipe);
router.patch('/:id', isAuth, checkId, updateRecipe);
router.delete('/:id', isAuth, checkId, deleteRecipe);
router.post('/:id/share', isAuth, checkId, shareRecipe);
router.delete('/:id/share/:userId', isAuth, checkId, unshareRecipe);

export default router;
