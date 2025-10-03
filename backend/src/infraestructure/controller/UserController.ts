import { UserApplication } from '../../application/UserApplication';
import { User } from '../../domain/User';
import { Request, Response } from 'express';
import { CreateUserDto, UpdateUserDto } from '../dtos/user.dto';
import moment from 'moment-timezone';

const nameRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;
const emailRegex = /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,25}$/;

function validarDatosUsuario({ usu_nombre, usu_email, usu_password }: Partial<User>) {
    if (usu_nombre && !nameRegex.test(usu_nombre.trim()))
        return "Nombre inválido";
    if (usu_email && !emailRegex.test(usu_email.trim()))
        return "Correo electrónico no válido";
    if (usu_password && !passwordRegex.test(usu_password.trim()))
        return "La contraseña debe tener al menos 6 caracteres y máximo 25, incluyendo al menos una letra y un número";
    return null;
}

// Helper para manejar respuestas
async function manejarRespuesta(response: Response, callback: () => Promise<any>): Promise<Response> {
    try {
        return await callback();
    } catch (error) {
        return response.status(500).json({ message: "Error en el servidor" });
    }

}

//peticion request y response
export class UserController {
    private app: UserApplication;

    constructor(app: UserApplication) {
        this.app = app;
    }

    async login(request: Request, response: Response): Promise<string | Response> {
        return manejarRespuesta(response, async () => {
            const { usu_email, usu_password } = request.body;
            if (!usu_email || !usu_password) {
                return response.status(400).json({ error: "Email y contraseña son requeridos" });
            }
            const messageErrors = validarDatosUsuario({ usu_email, usu_password });
            if (messageErrors) return response.status(400).json({ message: messageErrors });

            const token = await this.app.login(usu_email, usu_password);
            if (!token) return response.status(401).json({ error: "Invalid Credentials" });

            return response.status(200).json({ token });
        })
    }

    async registerUser(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const { usu_nombre, usu_email, usu_password }: CreateUserDto = request.body;
            const messageErrors = validarDatosUsuario({ usu_nombre, usu_email, usu_password });
            if (messageErrors) return response.status(400).json({ message: messageErrors });

            const user: Omit<User, "usu_id"> = {
                usu_nombre,
                usu_email,
                usu_password,
                usu_fecha_registro: new Date(),
                usu_ultimo_acceso: new Date(),
                usu_activo: 1,
                usu_saldo_actual: 0,
                usu_total_ingresos: 0,
                usu_total_gastos: 0,
                usu_total_deudas: 0
            };
            const userId = await this.app.createUser(user);

            const fechaRegistroCol = moment(user.usu_fecha_registro).tz("America/Bogota").format("YYYY-MM-DD HH:mm:ss");
            const ultimoAccesoCol = moment(user.usu_ultimo_acceso).tz("America/Bogota").format("YYYY-MM-DD HH:mm:ss");

            return response.status(201).json({ message: "Usuario registrado correctamente", userId, usu_fecha_registro: fechaRegistroCol, usu_ultimo_acceso: ultimoAccesoCol});
        });
    }

    async searchUserById(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const userId = parseInt(request.params.id);
            if (isNaN(userId)) return response.status(400).json({ message: "ID inválido" });

            const user = await this.app.getUserById(userId);
            if (!user) return response.status(404).json({ message: "El usuario que busca no existe" });

            return response.status(200).json(user);
        });
    }

    async searchUserByEmail(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const { email } = request.params;
            if (!emailRegex.test(email)) return response.status(400).json({ message: "Correo electrónico no válido" });

            const user = await this.app.getUserByEmail(email);
            if (!user) return response.status(404).json({ message: "El usuario que busca no existe" });

            return response.status(200).json(user);
        });
    }

    async allUsers(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const users = await this.app.getAllUsers();
            return response.status(200).json(users);
        });
    }

    async downdUser(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const userId = parseInt(request.params.id);
            if (isNaN(userId)) return response.status(400).json({ message: "ID inválido" });

            const user = await this.app.deleteUser(userId);
            if (!user) return response.status(404).json({ message: "El usuario no existe" });
            return response.status(200).json({ message: "Usuario dado de baja correctamente" });
        });
    }

    async updateUser(request: Request, response: Response): Promise<Response> {
        return manejarRespuesta(response, async () => {
            const userId = parseInt(request.params.id);
            if (isNaN(userId)) return response.status(400).json({ message: "ID inválido" });

            const { usu_nombre, usu_email, usu_password }: UpdateUserDto = request.body;
            const messageErrors = validarDatosUsuario({ usu_nombre, usu_email, usu_password });
            if (messageErrors) return response.status(400).json({ message: messageErrors });

            const updateData: UpdateUserDto = { usu_nombre, usu_email, usu_password };
            const user = await this.app.updateUser(userId, updateData);
            if (!user) return response.status(404).json({ message: "El usuario no existe" });

            return response.status(200).json({ message: "Usuario actualizado correctamente", user });
        });
    }
}