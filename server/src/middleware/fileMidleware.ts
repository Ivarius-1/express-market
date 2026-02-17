import { type Request } from "express";
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { type FileFilterCallback } from 'multer';

const storage = multer.diskStorage({
    destination: (req: Request, file, cb) => {
        const userId = req.user?.id
        const dir = path.resolve(`uploads/avatars/${userId}`)

        if(!fs.existsSync(dir)){
            fs.mkdirSync(dir, { recursive: true})
        }
        cb(null, dir)
    },
    filename: (req: Request, file, cb) => {
        cb(null, 'avatar' + path.extname(file.originalname))
    }
})

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if(!file.mimetype.startsWith('image/')) { 
        return cb(new Error('Можно загружать только изображения'))
    }
    cb(null, true)
}

export const uploadAvatar = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024}
})