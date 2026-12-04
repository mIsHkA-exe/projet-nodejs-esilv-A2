import {isValidId} from "../utils/validators.js";

export default function checkParams(req, res, next) {
    if (!Object.values(req.params).every(isValidId)) return res.sendStatus(400);
    next();
}
