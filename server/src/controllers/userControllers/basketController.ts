import { type Request, type Response } from "express";
import { prisma } from "../../prisma/prisma.ts";

export class basketController{
    getBasket = async (req:Request, res:Response) => {
        try {
            const userId = req.user?.id
            //получаем содержимое продукта через include
            const basket = await prisma.basket.findUnique({
                where: {userId: Number(userId)},
                include: {
                    item: {
                        include: {
                            product: true
                        }
                    }
                }
            })
            // проверка чтобы вместо ошибки выдало пустой массив
            if(!basket) {
                return res.status(200).json({
                    status: true,
                    data: [],
                    totalCost: 0
                })
            }
            //вычисление суммы оплаты
            //функциональный стиль 
            const totalCost = basket.item.reduce((acc, curr) => {
                return acc + (curr.product.price * curr.quantity)
            }, 0)
            //не функциональный стиль
            // let totalCost = 0

            // basket.item.forEach((curr)=>{
                // totalCost += curr.product.price * curr.quantity
            // })

            res.status(200).json({
                status: true,
                data: basket,
                totalCost: totalCost
            })
        } catch (e:unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status: false,
                message: 'Server error'
            })
        }
    }
    addToBasket = async (req:Request, res:Response) => {
        try {
            const userId = req.user?.id
            const { productId, quantity = 1 } = req.body

            //проверка наличия товара на складе 
            const product = await prisma.product.findUnique({
                where:{id: Number(productId)}
            })
            //проверка на существование продукта
            if(!product) {
                return res.status(404).json({
                    status: false,
                    message: 'Product not found'
                })
            }
            //если товара нет 
            if(product.amount <= 0){
                return res.status(400).json({
                    status:false,
                    message: 'The product is out of stock'
                })
            }
            //если товара в корзине больше чем на складе
            if(product.amount < Number(quantity)){
                return res.status(400).json({
                    status: false,
                    message: `Not enough product, available: ${product.amount}`
                })
            }

            const basket = await prisma.basket.upsert({
                where: {userId: Number(userId)},
                update: {},
                create: {userId: Number(userId)}
            })

            const existingItem = await prisma.basketItem.findFirst({
                where: {
                    basketId: basket.id,
                    productId: Number(productId)
                }
            })

            if(existingItem) {
                await prisma.basketItem.update({
                    where:{id:existingItem.id},
                    data:{quantity: existingItem.quantity + Number(quantity)}
                })
            } else { 
                await prisma.basketItem.create({
                    data:{
                        basketId: basket.id,
                        productId: Number(productId),
                        quantity: Number(quantity)
                    }
                })
            }
            res.status(201).json({
                status: true,
                message: 'Added to basket'
            })
        } catch (e:unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error ${message}`, e)
            return res.status(500).json({
                status: false,
                message: 'Server error'
            })
        }
    }
    removeFromBasket = async (req:Request, res:Response) => {
        try {
            const {basketItemId} = req.body

            await prisma.basketItem.delete({
                where:{id: Number(basketItemId)}
            })
            res.status(200).json({
                status: false,
                message: 'Delete from basket'
            })
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status: false,
                message: 'Server error'
            })
        }
    }
}