import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'crypto'
import { type Request, type Response } from 'express'
import { prisma } from '../../prisma/prisma.ts'
import { redis } from '../../config/redis.ts'

export class authorizationController {
    authUser = async (req: Request, res: Response) => {
        try {
            const {login, password} = req.body
            //валидация
            const user = await prisma.user.findUnique({where:{login}})
            if(!user) {
                return res.status(401).json({message:'Incorrect login or password'})
            }
            const validPassword = await bcrypt.compare(password, user.password)
            if(!validPassword) {
                return res.status(401).json({message:'Incorrect login or password'})
            }
            //создание access токена
            const accessToken = jwt.sign(
                {
                    id: user.id
                },
                process.env.ACCESS_SECRET as string,
                {expiresIn: process.env.ACCESS_EXPIRES } as jwt.SignOptions
            )
            //генерация id токена для будущей проверки
            const tokenId = randomUUID()
            //создание токена (кладу в него id пользователя и id токена)
            const refreshToken = jwt.sign(
                {
                    id: user.id,
                    tokenId
                },
                process.env.REFRESH_SECRET as string,
                {expiresIn: process.env.REFRESH_EXPIRES} as jwt.SignOptions
            )
            //передача refresh токена в redis, поиск происходит по id пользователя 
            await redis.set(
                `refresh:${user.id}`,
                tokenId,
                {EX: 30 * 24 * 60 * 60}
            )
            //обновление статуса
            const updateUser = await prisma.user.update({
                where:{login},
                data:{online:true}
            })

            //передача токенов в куки
            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                sameSite: 'strict',
                secure: false,
                maxAge: 15 * 60 * 1000
            })

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                sameSite: 'strict',
                secure: false,
                maxAge: 30 * 24 * 60 * 60 * 1000
            })

            res.status(200).json({
                status:true,
                message:"Successful login"
            })
        } catch (e: unknown) {
            //проверка имеет ли e класс error если да то кладём её в e.message, если нет возвращаем заглушку
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Login error: ${message}`, e)
            return res.status(500).json({
                status:false,
                message:"Login error"
            })
        }
    }
    logoutUser = async (req: Request, res: Response) => {
        try {
            //обновляем статус пользователя (достаём логин из токена)
            const user = await prisma.user.update({
                where:{id: req.user!.id},
                data:{online: false}
            })
            //удаляем refresh токен и куки
            await redis.del(`refresh:${req.user!.id}`)
            res.clearCookie('accessToken')
            res.clearCookie('refreshToken')

            res.status(200).json({
                status:true,
                message:'Successful logout'
            })
        } catch (e: unknown) {
            //проверка имеет ли e класс error если да то кладём её в e.message, если нет возвращаем заглушку
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Logout error: ${message}`, e)
            return res.status(500).json({
                status: false,
                message: 'Logout error'
            })
        }
    }
}
