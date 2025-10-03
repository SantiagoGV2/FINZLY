export interface User{
    usu_id: number;
    usu_nombre: string;
    usu_email: string;
    usu_password:string;
    usu_fecha_registro: Date;
    usu_ultimo_acceso: Date;
    usu_activo: number;
    usu_saldo_actual: number;
    usu_total_ingresos: number;
    usu_total_gastos: number;
    usu_total_deudas: number;
}