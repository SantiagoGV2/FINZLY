export type DireccionDeuda = 'debo' | 'me_deben';
export type EstadoDeudaGuardado = 'activa' | 'pagada' | 'cancelada';
export type EstadoDeuda = EstadoDeudaGuardado | 'vencida';
export type TipoDeuda = 'personal' | 'tarjeta_credito' | 'credito_consumo' | 'hipotecario' | 'vehiculo' | 'educativo' | 'otro';

export interface Deuda {
    deu_id: number;
    deu_usuario_id: number;
    deu_direccion: DireccionDeuda;
    deu_contraparte: string;
    deu_tipo: TipoDeuda;
    deu_monto_inicial: string;
    deu_tasa_interes_ea: string;
    deu_cuota_mensual: string | null;
    deu_dia_pago: number | null;
    deu_fecha_inicio: string;
    deu_fecha_vencimiento: string | null;
    deu_estado: EstadoDeudaGuardado;
    deu_notas: string | null;
    deu_fecha_pagada: Date | null;
}

export interface DeudaConEstado extends Omit<Deuda, 'deu_estado'> {
    estado: EstadoDeuda;
    total_pagado: string;
    total_intereses: string;
    saldo_pendiente: string;
}

export interface PagoDeuda {
    pde_id: number;
    pde_deuda_id: number;
    pde_usuario_id: number;
    pde_monto: string;
    pde_monto_interes: string;
    pde_fecha: string;
    pde_nota: string | null;
    pde_transaccion_id: number | null;
}
