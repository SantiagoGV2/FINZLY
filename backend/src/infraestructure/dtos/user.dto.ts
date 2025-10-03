// Para el registro, todos los campos son obligatorios
export interface CreateUserDto {
    usu_nombre: string;
    usu_email: string;
    usu_password: string;
}

// Para la actualización, todos los campos son opcionales
export interface UpdateUserDto {
    usu_nombre?: string;
    usu_email?: string;
    usu_password?: string;
}