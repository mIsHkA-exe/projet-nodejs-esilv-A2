import {Router} from "express";
import isAuth from "../middlewares/isAuth.js";
import checkParams from "../middlewares/checkParams.js";
import loadList from "../middlewares/loadList.js";
import { listLists, createList, generateList, getList, updateList, deleteList, addItem, updateItem, deleteItem, addRecipeToList, shareList, unshareList } from "../controllers/lists.controller.js";

const router= new Router();

router.get('', isAuth, listLists);
router.post('', isAuth, createList);
router.post('/generate', isAuth, generateList);
router.get('/:id', isAuth, checkParams, loadList("read"), getList);
router.patch('/:id', isAuth, checkParams, loadList("write"), updateList);
router.delete('/:id', isAuth, checkParams, loadList("write"), deleteList);
router.post('/:id/items', isAuth, checkParams, loadList("write"), addItem);
router.patch('/:id/items/:itemId', isAuth, checkParams, loadList("write"), updateItem);
router.delete('/:id/items/:itemId', isAuth, checkParams, loadList("write"), deleteItem);
router.post('/:id/recipes', isAuth, checkParams, loadList("write"), addRecipeToList);
router.post('/:id/share', isAuth, checkParams, loadList("write"), shareList);
router.delete('/:id/share/:userId', isAuth, checkParams, loadList("write"), unshareList);

export default router;
