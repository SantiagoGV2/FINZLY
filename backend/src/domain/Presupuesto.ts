export interface Presupuesto {
    pre_id: number;
    pre_usuario_id: number;
    pre_categoria_id: number;
    pre_mes: string;
    pre_monto_limite: string;
    pre_alerta_porcentaje: number;
}

export interface PresupuestoConProgreso extends Presupuesto {
    cat_nombre: string;
    cat_color: string;
    cat_icono: string;
    gastado: string;
    disponible: string;
    porcentaje_usado: string;
    en_alerta: boolean;
    excedido: boolean;
}
