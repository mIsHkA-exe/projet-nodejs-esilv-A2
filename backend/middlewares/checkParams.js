import {isValidId} from "../utils/validators.js";

export default function checkParams(req, res, next) {
    if (!Object.values(req.params).every(isValidId)) return res.status(400).json({ message: "Requête invalide" });
    next();
}
