export default function checkId(req , res , next){
    if (req.user){
       const { id } = Number(req.params.id);
       if (Number.isNaN(id)) return res.sendStatus(404);
       return next();
    }
    res.sendStatus(401);
}
