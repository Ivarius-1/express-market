import z from "zod";

export const registrationShema = z.object({
    login: z 
        .string()
        .min(3, 'Login is too short')
        .max(15, 'Login is too long')
        .regex(/^[a-zA-Z0-9_]+$/, 'Only latin and numbers'),
    password: z
        .string()
        .min(3, 'Passworn is too short')
})