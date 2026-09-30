import { TipoCuenta } from "../../../domain/Cuenta";

export interface CreateCuentaDto {
    cue_nombre: string;
    cue_tipo: TipoCuenta;
    cue_saldo_inicial?: string;
    cue_limite_credito?: string | null;
    cue_color?: string;
    cue_icono?: string;
    cue_incluir_en_total?: boolean;
}

export interface UpdateCuentaDto {
    cue_nombre?: string;
    cue_color?: string;
    cue_icono?: string;
    cue_incluir_en_total?: boolean;
    cue_limite_credito?: string | null;
}
