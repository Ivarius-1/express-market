import { type Request, type Response } from "express";
import { prisma } from "../../prisma/prisma.ts";

export class categoriesController{
    getCategories = async (req:Request, res:Response) => {
        try {
            const categories = await prisma.categories.findMany()
            res.status(200).json({
                status: true,
                data: categories
            })
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Categories get error: ${message}`, e)
            return res.status(500).json({
                status:false,
                message: 'Server error'
            })
        }
    }
    createCategories = async (req:Request, res:Response) => {
        try{
        const { name } = req.body
        await prisma.categories.create({
            data: {
                name
            }
        })
        res.status(201).json({ status: true })
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Categories creation error: ${message}`, e)
            return res.status(500).json({
                status: false,
                message: "Categories creation error"
            })
        }
    }
}