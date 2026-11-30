import { Router } from "express";
import ingredientRouter from "./ingredient.js";
import recipeRouter from "./recipes.js";

const router= new Router();
router.use("/ingredients", ingredientRouter);
router.use("/recipes", recipeRouter);

export default router;