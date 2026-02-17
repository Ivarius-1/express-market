import { redis } from "../config/redis.ts";
import { type Request, type Response, type NextFunction } from 'express'

interface RateLimitOptions{
    keyPrefix: string
    limit: number
    windowSec: number
}

export const rateLimit = ({keyPrefix, limit, windowSec}: RateLimitOptions) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const identifier = req.user?.id || req.ip
            const key = `${keyPrefix}:${identifier}`
            //если ключа нет, то создаёт и ставит 1
            //если ключ есть, то добавляет к нему 1 
            const current = await redis.incr(key)
            //если ключ равен 1, то запускается отчёт по истечению которого ключ удалиться 
            if(current === 1){
                await redis.expire(key, windowSec)
            }
            if(current > limit){
                return res.status(429).json({message:'Number of requests exceeded'})
            }
            next()
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Rate limit error: ${message}`, e)
            //если редис упадёт то пропускаю пользователя чтобы сервис продолжал работать
            next()
        }
    }
}