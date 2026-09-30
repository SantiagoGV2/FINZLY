import { DireccionDeuda, TipoDeuda } from "../../../domain/Deuda";

export interface CreateDeudaDto {
    deu_direccion: DireccionDeuda;
    deu_contraparte: string;
    deu_tipo: TipoDeuda;
    deu_monto_inicial: string;
    deu_tasa_interes_ea?: string;
    deu_cuota_mensual?: string | null;
    deu_dia_pago?: number | null;
    deu_fecha_inicio?: string;
    deu_fecha_vencimiento?: string | null;
    deu_notas?: string | null;
}

export interface UpdateDeudaDto {
    deu_contraparte?: string;
    deu_tipo?: TipoDeuda;
    deu_cuota_mensual?: string | null;
    deu_dia_pago?: number | null;
    deu_fecha_vencimiento?: string | null;
    deu_notas?: string | null;
    deu_tasa_interes_ea?: string;
}

export interface PagarDeudaDto {
    monto: string;
    monto_interes?: string;
    cuenta_id: number;
    categoria_id: number;
    descripcion: string;
    fecha?: string;
    nota?: string | null;
}
