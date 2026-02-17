import jwt from 'jsonwebtoken'
import { type Request, type Response } from 'express'
import { redis } from '../../config/redis.ts'

export class refreshController{
    refresh = async (req: Request, res: Response) => {
        try{
        const refreshToken = req.cookies.refreshToken
            if(!refreshToken) {
                return res.status(401).json({message:'Token not found'})
            }

            const payload = await jwt.veryfy(refreshToken, process.env.REFRESH_TOKEN)

            const {userId, tokenId} = payload

            const storedTokenId = await redis.get(`refresh:${userId}`)
            if(!storedTokenId! || storedTokenId !== tokenId){
                return res.status(401).json({message:'Invalid token'})
            }
            const accessToken = jwt.sign(
                {
                    id: userId
                },
                process.env.ACCESS_SECRET,
                {expiresIn:process.env.ACCESS_EXPIRES}
            )

            res.cookie('accessToken', accessToken,{
                httpOnly:true,
                sameSite:'strict',
                secure: false,
                maxAge: 15 * 60 * 1000
            })
    } catch (e: unknown){
        const message = e instanceof Error ? e.message : 'Unknown error'
        console.error(`Refresh token error: ${message}`, e)
        return res.status(500).json({
            status:false,
            message:'Server error'
        })
    }
}
}