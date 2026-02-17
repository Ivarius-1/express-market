import jwt from 'jsonwebtoken'
import { type Request, type Response, type NextFunction } from 'express'

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    //достаём токен из куки
    const token = req.cookies.accessToken
    //проверка наличия
    if(!token){
        return res.status(401).json({error:'Token not found'})
    }
    try {
        // проверка правильности токена (указываем конкретные типы)
        const decoded = jwt.verify(token, process.env.ACCESS_SECRET as string) as {id: number}
        req.user = decoded
        next()
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Unknown error'
        console.error(`Invalid token: ${message}`, e)
        return res.status(403).json({error:'Invalid token'})
    }
}