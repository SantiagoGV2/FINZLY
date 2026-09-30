import { Presupuesto, PresupuestoConProgreso } from "./Presupuesto";

export interface NuevoPresupuesto {
    pre_usuario_id: number;
    pre_categoria_id: number;
    pre_mes: string;
    pre_monto_limite: string;
    pre_alerta_porcentaje?: number;
}

export interface CambiosPresupuesto {
    pre_monto_limite?: string;
    pre_alerta_porcentaje?: number;
}

export interface PresupuestoPort {
    create(data: NuevoPresupuesto): Promise<number>;
    update(id: number, usuarioId: number, changes: CambiosPresupuesto): Promise<boolean>;
    delete(id: number, usuarioId: number): Promise<boolean>;
    findById(id: number, usuarioId: number): Promise<PresupuestoConProgreso | null>;
    findRaw(id: number, usuarioId: number): Promise<Presupuesto | null>;
    findByMes(usuarioId: number, mes: string): Promise<PresupuestoConProgreso[]>;
    copiarMes(usuarioId: number, mesOrigen: string, mesDestino: string): Promise<number>;
}
