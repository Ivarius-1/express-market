import * as express from 'express'

declare global{
    namespace Express {
        //нужно чтобы ts понимал что id это не any или undefinded
        interface Request {
            user?: {
                id: number,
            },
            file?: Express.Multer.File
        }
    }
}