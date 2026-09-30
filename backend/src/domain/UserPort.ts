import { User, UserCredentials } from "./User";

export interface NuevoUsuario {
    usu_nombre: string;
    usu_email: string;
    usu_password_hash: string;
    usu_moneda?: string;
    usu_zona_horaria?: string;
}

export interface UserPort {
    createUser(user: NuevoUsuario): Promise<number>;
    updateUser(id: number, changes: Partial<Pick<User, 'usu_nombre' | 'usu_email' | 'usu_activo' | 'usu_ultimo_acceso'> & { usu_password_hash?: string }>): Promise<boolean>;
    deleteUser(id: number): Promise<boolean>;
    getUserById(id: number): Promise<User | null>;
    getUserByEmail(email: string): Promise<User | null>;
    getCredentials(email: string): Promise<UserCredentials | null>;
}
