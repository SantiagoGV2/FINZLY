import { Cuenta, CuentaConSaldo } from "./Cuenta";

export interface NuevaCuenta {
    cue_usuario_id: number;
    cue_nombre: string;
    cue_tipo: Cuenta['cue_tipo'];
    cue_saldo_inicial: string;
    cue_limite_credito?: string | null;
    cue_color: string;
    cue_icono: string;
    cue_incluir_en_total: boolean;
}

export interface CambiosCuenta {
    cue_nombre?: string;
    cue_color?: string;
    cue_icono?: string;
    cue_incluir_en_total?: boolean;
    cue_limite_credito?: string | null;
}

export interface CuentaPort {
    create(data: NuevaCuenta): Promise<number>;
    update(id: number, usuarioId: number, changes: CambiosCuenta): Promise<boolean>;
    archive(id: number, usuarioId: number): Promise<boolean>;
    findById(id: number, usuarioId: number): Promise<CuentaConSaldo | null>;
    findAll(usuarioId: number, incluirArchivadas?: boolean): Promise<CuentaConSaldo[]>;
    hasTransactions(id: number, usuarioId: number): Promise<boolean>;
}
