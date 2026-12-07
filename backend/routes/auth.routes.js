import { Router } from 'express'
import {login , register, me} from '../controllers/auth.controller.js'
import isAuth from '../middlewares/isAuth.js'

const router = new Router({ mergeParams: true});

router.post('/login', login)

router.post('/register', register)

router.get('/me', isAuth , me)
export default router ;
