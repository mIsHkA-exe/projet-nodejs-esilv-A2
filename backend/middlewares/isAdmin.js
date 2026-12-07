export default function isAdmin(req , res ,next){
    if (req.user){
        if (req.user.role === "admin") {
           return next();
        }
        return res.status(403).json({ message: "Réservé aux administrateurs" });
    }
    return res.status(401).json({ message: "Non authentifié" });
}
