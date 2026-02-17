import { Router } from "express";
import userRouter from "./userRoutes/userRoutes.ts";
import productRouter from "./productsRoutes/productsRoutes.ts";

export const route = Router()

route.use('/',userRouter)
route.use('/',productRouter)
