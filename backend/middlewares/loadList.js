import {ShoppingList} from "../models/associations.js";
import canAccess from "../utils/canAccess.js";

export default function loadList(action) {
    return async (req, res, next) => {
        const list= await ShoppingList.findByPk(req.params.id);
        if (!list) return res.sendStatus(404);
        if (!(await canAccess(req.user, list, action))) return res.sendStatus(403);
        req.list= list;
        next();
    };
}
