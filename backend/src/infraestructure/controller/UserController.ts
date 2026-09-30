import { Request, Response } from "express";
import { UserApplication } from "../../application/UserApplication";
import { CreateUserDto, UpdateUserDto } from "../dtos/Users/user.dto";

const emailRegex = /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,25}$/;
const nombreRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+){0,3}$/;

export class UserController {
    constructor(private app: UserApplication) {}

    async login(req: Request, res: Response): Promise<Response> {
        const { usu_email, usu_password } = req.body;
        if (!usu_email || !usu_password)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Email y contraseña requeridos" } });
        try {
            const token = await this.app.login(usu_email, usu_password);
            return res.status(200).json({ token });
        } catch {
            return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Credenciales inválidas" } });
        }
    }

    async registerUser(req: Request, res: Response): Promise<Response> {
        const { usu_nombre, usu_email, usu_password }: CreateUserDto = req.body;
        if (!usu_nombre || !usu_email || !usu_password)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre, email y contraseña requeridos" } });
        if (!nombreRegex.test(usu_nombre.trim()))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre inválido" } });
        if (!emailRegex.test(usu_email.trim()))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Email inválido" } });
        if (!passwordRegex.test(usu_password))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Contraseña: 6-25 caracteres, al menos una letra y un número" } });
        try {
            const userId = await this.app.createUser(usu_nombre.trim(), usu_email.trim(), usu_password);
            return res.status(201).json({ usu_id: userId });
        } catch (error: any) {
            if (error.message === "El correo ya está registrado")
                return res.status(409).json({ error: { code: "CONFLICT", message: "No se pudo completar el registro" } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async getUserById(req: Request, res: Response): Promise<Response> {
        const user = await this.app.getUserById(req.user.usuario_id);
        if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Usuario no encontrado" } });
        return res.status(200).json(user);
    }

    async updateUser(req: Request, res: Response): Promise<Response> {
        const { usu_nombre, usu_email, usu_password }: UpdateUserDto = req.body;
        if (usu_nombre != null && !nombreRegex.test(usu_nombre.trim()))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre inválido" } });
        if (usu_email != null && !emailRegex.test(usu_email.trim()))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Email inválido" } });
        if (usu_password != null && !passwordRegex.test(usu_password))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Contraseña: 6-25 caracteres, al menos una letra y un número" } });
        try {
            await this.app.updateUser(req.user.usuario_id, {
                usu_nombre: usu_nombre?.trim(),
                usu_email: usu_email?.trim(),
                usu_password,
            });
            return res.status(200).json({ message: "Usuario actualizado" });
        } catch (error: any) {
            if (error.message === "Usuario no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (error.message === "El correo ya está en uso")
                return res.status(409).json({ error: { code: "CONFLICT", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async deleteUser(req: Request, res: Response): Promise<Response> {
        try {
            await this.app.deleteUser(req.user.usuario_id);
            return res.status(200).json({ message: "Usuario dado de baja" });
        } catch {
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }
}
