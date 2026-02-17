import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware.ts";
import { rateLimit } from "../../middleware/rateLimit.ts";
import { registrationController } from "../../controllers/userControllers/registrationController.ts";
import { authorizationController } from "../../controllers/userControllers/authorizationController.ts";
import { profileController } from "../../controllers/userControllers/profileController.ts";
import { basketController } from "../../controllers/userControllers/basketController.ts";

const userRouter = Router()

const regController = new registrationController()
const authController = new authorizationController()
const profController = new profileController()
const cartController = new basketController()

userRouter.post('/reg', rateLimit({keyPrefix:'registration', limit:3, windowSec: 60}), regController.regUser)

userRouter.post('/auth', rateLimit({keyPrefix:'authorization', limit:5, windowSec: 60}), authController.authUser)
userRouter.post('/logout', authMiddleware, authController.logoutUser)

userRouter.post('/avatar', authMiddleware, rateLimit({keyPrefix:'avatar', limit:5, windowSec: 60}), profController.avatar)

userRouter.get('/basket', authMiddleware, rateLimit({keyPrefix:'get-basket', limit:30, windowSec: 60}), cartController.getBasket)
userRouter.post('/add-basket', authMiddleware, rateLimit({keyPrefix:'add-basket', limit: 10, windowSec: 60}), cartController.addToBasket)
userRouter.delete('/delete-basket', rateLimit({keyPrefix:'delete-basket', limit:20, windowSec: 60}), cartController.removeFromBasket)

export default userRouter