import { TipoAporte } from "../../../domain/Meta";

export interface CreateMetaDto {
    met_nombre: string;
    met_descripcion?: string | null;
    met_monto_objetivo: string;
    met_cuenta_id?: number | null;
    met_color?: string;
    met_icono?: string;
    met_imagen_url?: string | null;
    met_fecha_inicio?: string;
    met_fecha_objetivo?: string | null;
    met_prioridad?: number;
}

export interface UpdateMetaDto {
    met_nombre?: string;
    met_descripcion?: string | null;
    met_monto_objetivo?: string;
    met_cuenta_id?: number | null;
    met_color?: string;
    met_icono?: string;
    met_imagen_url?: string | null;
    met_fecha_objetivo?: string | null;
    met_estado?: 'en_progreso' | 'pausada' | 'cancelada';
    met_prioridad?: number;
}

export interface CreateAporteDto {
    tipo: TipoAporte;
    monto: string;
    fecha?: string;
    nota?: string | null;
}
