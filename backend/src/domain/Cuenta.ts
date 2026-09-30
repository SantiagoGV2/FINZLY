export type TipoCuenta = 'efectivo' | 'banco' | 'ahorro' | 'billetera_digital' | 'tarjeta_credito' | 'inversion';

export interface Cuenta {
    cue_id: number;
    cue_usuario_id: number;
    cue_nombre: string;
    cue_tipo: TipoCuenta;
    cue_saldo_inicial: string;
    cue_limite_credito: string | null;
    cue_color: string;
    cue_icono: string;
    cue_incluir_en_total: boolean;
    cue_archivada: boolean;
    cue_creado_en: Date;
    cue_actualizado_en: Date;
}

export interface CuentaConSaldo extends Omit<Cuenta, 'cue_creado_en' | 'cue_actualizado_en'> {
    saldo_actual: string;
}
