export interface CreatePresupuestoDto {
    pre_categoria_id: number;
    pre_mes: string;
    pre_monto_limite: string;
    pre_alerta_porcentaje?: number;
}

export interface UpdatePresupuestoDto {
    pre_monto_limite?: string;
    pre_alerta_porcentaje?: number;
}
