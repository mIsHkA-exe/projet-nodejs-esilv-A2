import { Router } from 'express'
import {login , register} from '../controllers/auth.controller.js'

const router = new Router({ mergeParams: true});

router.post('/login', login)

router.post('/register', register)

export default router ;
