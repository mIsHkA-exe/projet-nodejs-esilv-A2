import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import { User } from "../models/associations.js";

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.sendStatus(400);
  if (typeof email !== "string" || typeof password !== "string")
    return res.sendStatus(400);
  const cleanEmail = email?.toLowerCase().trim();
  const user = await User.scope("withPasswd").findOne({
    where: { email: cleanEmail },
  });
  if (!user) return res.sendStatus(401);
  if (!(await bcryptjs.compare(password, user.passwd)))
    return res.sendStatus(401);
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
  if (!email || !password || !nom) return res.sendStatus(400);
  if (
    typeof email !== "string" ||
    (typeof password !== "string" || password.length < 8) ||
    typeof nom !== "string" ||
    (prenom && typeof prenom !== "string")
  )
    return res.sendStatus(400);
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
      return res.sendStatus(400);
  }
  res.sendStatus(500);
}

export async function me(req , res) {
  const user  = req.user ;
  if (user) res.status(200).json({user : user});
  res.sendStatus(401)
}
