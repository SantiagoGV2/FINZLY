export type TipoPago = 'ingreso' | 'gasto';
export type FrecuenciaPago = 'diaria' | 'semanal' | 'quincenal' | 'mensual' | 'bimestral' | 'trimestral' | 'semestral' | 'anual';

export interface PagoProgramado {
    pap_id: number;
    pap_usuario_id: number;
    pap_cuenta_id: number;
    pap_categoria_id: number;
    pap_tipo: TipoPago;
    pap_nombre: string;
    pap_monto: string;
    pap_frecuencia: FrecuenciaPago;
    pap_fecha_inicio: string;
    pap_fecha_fin: string | null;
    pap_proxima_fecha: string;
    pap_dias_recordatorio: number;
    pap_registro_automatico: boolean;
    pap_activo: boolean;
}
