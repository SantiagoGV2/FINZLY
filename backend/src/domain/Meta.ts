export type EstadoMeta = 'en_progreso' | 'pausada' | 'completada' | 'cancelada';
export type TipoAporte = 'aporte' | 'retiro';

export interface Meta {
    met_id: number;
    met_usuario_id: number;
    met_nombre: string;
    met_descripcion: string | null;
    met_monto_objetivo: string;
    met_cuenta_id: number | null;
    met_color: string;
    met_icono: string;
    met_imagen_url: string | null;
    met_fecha_inicio: string;
    met_fecha_objetivo: string | null;
    met_estado: EstadoMeta;
    met_prioridad: number;
    met_fecha_completada: Date | null;
}

export interface MetaConProgreso extends Meta {
    monto_ahorrado: string;
    monto_restante: string;
    progreso: string;
    objetivo_alcanzado: boolean;
    dias_restantes: number | null;
}

export interface AporteMeta {
    apm_id: number;
    apm_meta_id: number;
    apm_usuario_id: number;
    apm_tipo: TipoAporte;
    apm_monto: string;
    apm_fecha: string;
    apm_nota: string | null;
    apm_transaccion_id: number | null;
}
