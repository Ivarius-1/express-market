import bcrypt from 'bcrypt'
import { type Request, type Response } from 'express';
import { prisma } from "../../prisma/prisma.ts";
import { registrationShema } from "../../validators/reg.shema.ts";

export class registrationController{
    regUser = async (req: Request, res: Response) => {
        try {
            //достаём login и password из схемы валидации
            const validators = registrationShema.parse(req.body)
            const {login, password} = validators
            //хэшируем пароль
            const hashedPassword = await bcrypt.hash(password, 10)
            //создаём пользователя
            const user = await prisma.user.create({
                data:{
                    login,
                    password: hashedPassword,
                    online: false
                }
            })

            res.status(201).json({
                status: true,
                message:'Create user'   
            })
            console.log(`User ${login} created`)
        } catch (e: unknown) {
            //проверка имеет ли e класс error если да то кладём её в e.message, если нет возвращаем заглушку
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status:false,
                message:'Server error'
            })
        }
    } 
}