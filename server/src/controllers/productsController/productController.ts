import { type Request, type Response } from "express";
import { prisma } from "../../prisma/prisma.ts";
import { id } from "zod/locales";

export class productController{
    getProducts = async (req: Request, res: Response) => {
        try {
            const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined
            const products = await prisma.product.findMany({
                where: categoryId ? { categoryId: categoryId }: {},
                orderBy:{id:'desc'}
            })
            res.status(200).json({
                status:true,
                data:products
            })
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status:false,
                message:'Server error'
            })
        }
    }
    createProduct = async (req:Request, res:Response) => {
        try {
            const { categoryId, name, description, price, amount } = req.body
            const product = await prisma.product.create({
                data:{
                    name,
                    description,
                    price,
                    amount,
                    category:{
                        connect:{id: categoryId}
                    }
                }
            })
            res.status(201).json({
                status:true,
                message:'Product created'
            })
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status:false,
                message:'Server error'
            })
        }
    }
    updateProduct = async (req:Request, res:Response) => {
        try {
            const {id, name, description, price, amount} = req.body
            await prisma.product.update({
                where: {id:id},
                data :{
                    name,
                    description,
                    price,
                    amount
                }
            })
            res.status(200).json({
                status:true,
                message:'Successful update'
            })
        } catch (e:unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                stauts:false,
                message:'Server error'
            })
        }
    }
    deleteProduct = async (req:Request, res:Response) => {
        try {
            const {id} = req.body
            await prisma.product.delete({
                where: {id:id}
            })
            res.status(200).json({
                status:true,
                message:'Successful delete'
            })
        } catch (e:unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Server error: ${message}`, e)
            return res.status(500).json({
                status: false,
                message:'Server error'
            })
        }
    }
}