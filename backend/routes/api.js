import { Router } from 'express'
import apiAuth from './auth.routes.js'
import apiAdmin from './admin.routes.js'
import ingredientRouter from "./ingredients.routes.js";
import recipeRouter from "./recipes.routes.js";
import listRouter from "./lists.routes.js";

const router= new Router();

router.use("/ingredients", ingredientRouter);
router.use("/recipes", recipeRouter);
router.use("/lists", listRouter);
router.use("/auth", apiAuth) ;
router.use("/admin", apiAdmin) ;

export default router ;
