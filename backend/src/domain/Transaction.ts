export type TipoTransaccion = "ingreso" | "gasto" | "transferencia";

export interface Transaction {
    tra_id: number;
    tra_usuario_id: number;
    tra_tipo: TipoTransaccion;
    tra_cuenta_id: number;
    tra_cuenta_destino_id: number | null;
    tra_categoria_id: number | null;
    tra_monto: string;
    tra_descripcion: string;
    tra_notas: string | null;
    tra_fecha: string;
    tra_pago_programado_id: number | null;
    tra_creado_en: Date;
    tra_actualizado_en: Date;
}

export interface FiltrosTransaccion {
    desde?: string;
    hasta?: string;
    tipo?: TipoTransaccion;
    cuenta_id?: number;
    categoria_id?: number;
    limite?: number;
    offset?: number;
}
