import { FrecuenciaPago, TipoPago } from "../../../domain/PagoProgramado";

export interface CreatePagoProgramadoDto {
    pap_cuenta_id: number;
    pap_categoria_id: number;
    pap_tipo: TipoPago;
    pap_nombre: string;
    pap_monto: string;
    pap_frecuencia: FrecuenciaPago;
    pap_fecha_inicio?: string;
    pap_fecha_fin?: string | null;
    pap_proxima_fecha: string;
    pap_dias_recordatorio?: number;
    pap_registro_automatico?: boolean;
}

export interface UpdatePagoProgramadoDto {
    pap_nombre?: string;
    pap_monto?: string;
    pap_cuenta_id?: number;
    pap_categoria_id?: number;
    pap_fecha_fin?: string | null;
    pap_dias_recordatorio?: number;
    pap_activo?: boolean;
}
