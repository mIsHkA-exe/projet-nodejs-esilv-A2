export default function checkId(req , res , next){
    if (req.user){
       const  id  = Number(req.params.id);
       if (Number.isNaN(id) || id < 0) return res.sendStatus(400);
       return next();
    }
    res.sendStatus(401);
}
