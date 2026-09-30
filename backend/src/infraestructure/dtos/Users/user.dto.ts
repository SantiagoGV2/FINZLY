export interface CreateUserDto {
    usu_nombre: string;
    usu_email: string;
    usu_password: string;
}

export interface UpdateUserDto {
    usu_nombre?: string;
    usu_email?: string;
    usu_password?: string;
}
