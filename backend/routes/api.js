import { Router } from "express";
import ingredientRouter from "./ingredient.js";

const router= new Router();
router.use("/ingredients", ingredientRouter);

export default router;