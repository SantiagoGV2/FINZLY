import { FrecuenciaPago, PagoProgramado, TipoPago } from "./PagoProgramado";

export interface NuevoPagoProgramado {
    pap_usuario_id: number;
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

export interface CambiosPagoProgramado {
    pap_nombre?: string;
    pap_monto?: string;
    pap_cuenta_id?: number;
    pap_categoria_id?: number;
    pap_fecha_fin?: string | null;
    pap_dias_recordatorio?: number;
    pap_activo?: boolean;
}

export interface RegistroResult {
    tra_id: number;
    pap_proxima_fecha: string;
    pap_activo: boolean;
}

export interface PagoProgramadoPort {
    create(data: NuevoPagoProgramado): Promise<number>;
    update(id: number, usuarioId: number, changes: CambiosPagoProgramado): Promise<boolean>;
    delete(id: number, usuarioId: number): Promise<boolean>;
    findById(id: number, usuarioId: number): Promise<PagoProgramado | null>;
    findAll(usuarioId: number, soloActivos?: boolean): Promise<PagoProgramado[]>;
    registrarAhora(id: number, usuarioId: number, nuevaFecha: string, activo: boolean): Promise<RegistroResult>;
}
