import { User } from "../domain/User";
import { NuevoUsuario, UserPort } from "../domain/UserPort";
import { PasswordPort } from "../domain/PasswordPort";
import { TokenPort } from "../domain/TokenPort";

export class UserApplication {
    constructor(
        private port: UserPort,
        private password: PasswordPort,
        private token: TokenPort,
    ) {}

    async login(email: string, plain: string): Promise<string> {
        const user = await this.port.getUserByEmail(email);
        if (!user || !user.usu_activo) throw new Error("Credenciales inválidas");

        const match = await this.password.compare(plain, user.usu_password_hash);
        if (!match) throw new Error("Credenciales inválidas");

        await this.port.updateUser(user.usu_id, { usu_ultimo_acceso: new Date() });
        return this.token.generate({ usuario_id: user.usu_id, email: user.usu_email });
    }

    async createUser(nombre: string, email: string, plain: string): Promise<number> {
        const existing = await this.port.getUserByEmail(email);
        if (existing) throw new Error("El correo ya está registrado");

        const hash = await this.password.hash(plain);
        const nuevo: NuevoUsuario = { usu_nombre: nombre, usu_email: email, usu_password_hash: hash };
        return this.port.createUser(nuevo);
    }

    async updateUser(id: number, changes: { usu_nombre?: string; usu_email?: string; usu_password?: string }): Promise<boolean> {
        const existing = await this.port.getUserById(id);
        if (!existing) throw new Error("Usuario no encontrado");

        const toUpdate: Partial<Pick<User, 'usu_nombre' | 'usu_email' | 'usu_password_hash'>> = {};
        if (changes.usu_nombre) toUpdate.usu_nombre = changes.usu_nombre;
        if (changes.usu_email) {
            const taken = await this.port.getUserByEmail(changes.usu_email);
            if (taken && taken.usu_id !== id) throw new Error("El correo ya está en uso");
            toUpdate.usu_email = changes.usu_email;
        }
        if (changes.usu_password) {
            toUpdate.usu_password_hash = await this.password.hash(changes.usu_password);
        }
        return this.port.updateUser(id, toUpdate);
    }

    async deleteUser(id: number): Promise<boolean> {
        const existing = await this.port.getUserById(id);
        if (!existing) throw new Error("Usuario no encontrado");
        return this.port.deleteUser(id);
    }

    async getUserById(id: number): Promise<User | null> {
        return this.port.getUserById(id);
    }
}
