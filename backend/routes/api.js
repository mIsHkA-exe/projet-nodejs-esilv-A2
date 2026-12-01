import { Router } from 'express'
import apiAuth from './auth.routes.js'
import apiAdmin from './admin.routes.js'

const router = new Router({ mergeParams: true});

router.use("/auth", apiAuth) ;
router.use("/admin", apiAdmin) ;

export default router ;
