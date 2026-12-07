export default function checkId(req , res , next){
    if (req.user){
       const  id  = Number(req.params.id);
       if (Number.isNaN(id) || id < 0) return res.status(400).json({ message: "Requête invalide" });
       return next();
    }
    res.status(401).json({ message: "Non authentifié" });
}
