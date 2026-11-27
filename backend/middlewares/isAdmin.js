export default function isAdmin(req , res ,next){
    if (req.user){
        if (req.user.role === "admin") {
           return next();
        }
        return res.sendStatus(403);
    }
    return res.sendStatus(401);
}
