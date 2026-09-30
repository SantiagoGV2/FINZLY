import { CuentaConSaldo, TipoCuenta } from "../domain/Cuenta";
import { CambiosCuenta, CuentaPort, NuevaCuenta } from "../domain/CuentaPort";

export class CuentaApplication {
    constructor(private port: CuentaPort) {}

    async create(usuarioId: number, data: Omit<NuevaCuenta, 'cue_usuario_id'>): Promise<number> {
        if (data.cue_limite_credito != null && data.cue_tipo !== 'tarjeta_credito') {
            throw new Error("El límite de crédito solo aplica para tarjetas de crédito");
        }
        return this.port.create({ ...data, cue_usuario_id: usuarioId });
    }

    async update(id: number, usuarioId: number, changes: CambiosCuenta): Promise<boolean> {
        const cuenta = await this.port.findById(id, usuarioId);
        if (!cuenta) throw new Error("Cuenta no encontrada");

        if (changes.cue_limite_credito != null && cuenta.cue_tipo !== 'tarjeta_credito') {
            throw new Error("El límite de crédito solo aplica para tarjetas de crédito");
        }
        return this.port.update(id, usuarioId, changes);
    }

    async archive(id: number, usuarioId: number): Promise<boolean> {
        const cuenta = await this.port.findById(id, usuarioId);
        if (!cuenta) throw new Error("Cuenta no encontrada");
        return this.port.archive(id, usuarioId);
    }

    async findById(id: number, usuarioId: number): Promise<CuentaConSaldo | null> {
        return this.port.findById(id, usuarioId);
    }

    async findAll(usuarioId: number, incluirArchivadas?: boolean): Promise<CuentaConSaldo[]> {
        return this.port.findAll(usuarioId, incluirArchivadas);
    }
}
