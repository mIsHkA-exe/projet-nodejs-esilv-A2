import jwt from "jsonwebtoken";
import { User } from "../models/associations.js";

export default async function isAuth(req, res, next) {
  const { authorization } = req.headers;
  if (!authorization) return res.status(401).json({ message: "Non authentifié" });
  if (!authorization.startsWith("Bearer ")) return res.status(401).json({ message: "Non authentifié" });
  const token = authorization.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const id = payload.sub;
    const user = await User.findByPk(id);
    if (!user) return res.status(401).json({ message: "Non authentifié" });
    req.user = user;
    next();
  } catch (e) {
    if (e.name === "TokenExpireError" || e.name === "JsonWebTokenError") return res.status(401).json({ message: "Token invalide ou expiré" });
    return res.status(500).json({ message: "Erreur serveur" });
  }
}
