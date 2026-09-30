export interface User {
    usu_id: number;
    usu_nombre: string;
    usu_email: string;
    usu_moneda: string;
    usu_zona_horaria: string;
    usu_activo: boolean;
    usu_ultimo_acceso: Date | null;
    usu_creado_en: Date;
    usu_actualizado_en: Date;
}

export interface UserCredentials {
    usu_id: number;
    usu_email: string;
    usu_password_hash: string;
    usu_activo: boolean;
}
