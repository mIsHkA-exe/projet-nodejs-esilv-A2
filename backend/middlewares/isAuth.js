import jwt from "jsonwebtoken";
import { User } from "../models/associations.js";

export default async function isAuth(req, res, next) {
  const { authorization } = req.headers;
  if (!authorization) return res.sendStatus(401);
  if (!authorization.startsWith("Bearer ")) return res.sendStatus(401);
  const token = authorization.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const id = payload.sub;
    const user = await User.findByPk(id);
    if (!user) return res.sendStatus(401);
    req.user = user;
    next();
  } catch (e) {
    if (e.name === "TokenExpireError" || e.name === "JsonWebTokenError") return res.sendStatus(401);
    return res.sendStatus(500);
  }
}
