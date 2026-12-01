import {Router} from "express";
import isAdmin from '../middlewares/isAdmin.js'
import isAuth from '../middlewares/isAuth.js'
import {listUser, getUser, updateRole, stats, deleteUser} from '../controllers/admin.controller.js'
import checkId from '../middlewares/checkId.js'

const router = new Router({mergeParams : true})


router.get('/users', isAuth, isAdmin, listUser);

router.get('/users/:id', isAuth , isAdmin , checkId , getUser);

router.patch('/users/:id/role' , isAuth, isAdmin, checkId , updateRole);

router.get('/stats', isAuth, isAdmin , stats);

router.delete('/users/:id', isAuth, isAdmin, checkId, deleteUser);

export default router
