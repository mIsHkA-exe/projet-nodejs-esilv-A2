import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import { User } from "../models/associations.js";

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email et mot de passe requis" });
  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ message: "Format de l'email ou du mot de passe invalide" });
  const cleanEmail = email?.toLowerCase().trim();
  const user = await User.scope("withPasswd").findOne({
    where: { email: cleanEmail },
  });
  if (!user) return res.status(401).json({ message: "Email ou mot de passe incorrect" });
  if (!(await bcryptjs.compare(password, user.passwd)))
    return res.status(401).json({ message: "Email ou mot de passe incorrect" });
  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
  return res.status(200).json({
    token: token,
    user: {
      id: user.id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      role: user.role,
    },
  });
}

export async function register(req, res) {
  const { email, password, nom, prenom } = req.body;
  if (!email || !password || !nom) return res.status(400).json({ message: "Email, mot de passe et nom requis" });
  if (
    typeof email !== "string" ||
    (typeof password !== "string" || password.length < 8) ||
    typeof nom !== "string" ||
    (prenom && typeof prenom !== "string")
  )
    return res.status(400).json({ message: "Données invalides (mot de passe : 8 caractères minimum)" });
  const cleanEmail = email.toLowerCase().trim();
  try {
    const user = await User.create({
      email: cleanEmail,
      passwd: password,
      nom: nom,
      prenom: prenom ?? null,
    });
    return res.status(201).json({
      id: user.id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      role: user.role,
    });
  } catch (e) {
    if (
      e.name === "SequelizeUniqueConstraintError" ||
      e.name === "SequelizeValidationError"
    )
      return res.status(400).json({ message: "Email déjà utilisé ou invalide" });
  }
  res.status(500).json({ message: "Erreur serveur" });
}

export async function me(req , res) {
  const user  = req.user ;
  if (user) return res.status(200).json({user : user});
  res.status(401).json({ message: "Non authentifié" })
}
