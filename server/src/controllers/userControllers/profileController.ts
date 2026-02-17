import { type Request, type Response } from "express";
import { prisma } from "../../prisma/prisma.ts";

export class profileController {
    avatar = async (req: Request, res: Response) => {
        try {
            const userId = req.user?.id

            if(!req.file){
                return res.status(401).json({
                    status:false,
                    message: 'File not loaded'
                })
            }

            const avatarPath = `avatars/${userId}/${req.file.filename}`

            if(typeof userId !== 'number'){
                return res.status(401).json({message:'Unauthorized'})
            }

            await prisma.user.update({
                where:{id:userId},
                data:{avatar:avatarPath}
            })

            res.status(200).json({
                status:true,
                message:'Successful upload'
            })

        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : 'Unknown error'
            console.error(`Upload error ${message}`, e)
            return res.status(500).json({
                status:false,
                error:'Upload error'
            })
        }
    }
}