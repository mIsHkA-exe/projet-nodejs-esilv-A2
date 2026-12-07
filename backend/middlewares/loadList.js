import {ShoppingList} from "../models/associations.js";
import canAccess from "../utils/canAccess.js";

export default function loadList(action) {
    return async (req, res, next) => {
        const list= await ShoppingList.findByPk(req.params.id);
        if (!list) return res.status(404).json({ message: "Ressource introuvable" });
        if (!(await canAccess(req.user, list, action))) return res.status(403).json({ message: "Accès refusé" });
        req.list= list;
        next();
    };
}
