import { PresupuestoConProgreso } from "../domain/Presupuesto";
import { CambiosPresupuesto, NuevoPresupuesto, PresupuestoPort } from "../domain/PresupuestoPort";

export class PresupuestoApplication {
    constructor(private port: PresupuestoPort) {}

    async create(usuarioId: number, data: Omit<NuevoPresupuesto, 'pre_usuario_id'>): Promise<number> {
        const primerDia = this.normalizarMes(data.pre_mes);
        return this.port.create({ ...data, pre_usuario_id: usuarioId, pre_mes: primerDia });
    }

    async update(id: number, usuarioId: number, changes: CambiosPresupuesto): Promise<boolean> {
        const existing = await this.port.findRaw(id, usuarioId);
        if (!existing) throw new Error("Presupuesto no encontrado");
        return this.port.update(id, usuarioId, changes);
    }

    async delete(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.port.findRaw(id, usuarioId);
        if (!existing) throw new Error("Presupuesto no encontrado");
        return this.port.delete(id, usuarioId);
    }

    async findById(id: number, usuarioId: number): Promise<PresupuestoConProgreso | null> {
        return this.port.findById(id, usuarioId);
    }

    async findByMes(usuarioId: number, mes?: string): Promise<PresupuestoConProgreso[]> {
        const mesNorm = mes ? this.normalizarMes(mes) : this.mesActual();
        return this.port.findByMes(usuarioId, mesNorm);
    }

    async copiarMesAnterior(usuarioId: number, mesDestino?: string): Promise<number> {
        const destino = mesDestino ? this.normalizarMes(mesDestino) : this.mesActual();
        const origen = this.mesAnterior(destino);
        return this.port.copiarMes(usuarioId, origen, destino);
    }

    private normalizarMes(mes: string): string {
        if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error("Mes inválido (YYYY-MM)");
        const d = new Date(mes + '-01T00:00:00Z');
        if (isNaN(d.getTime())) throw new Error("Mes inválido (YYYY-MM)");
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01`;
    }

    private mesActual(): string {
        const now = new Date();
        return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-01`;
    }

    private mesAnterior(mes: string): string {
        const [year, month] = mes.split('-').map(Number);
        const prev = new Date(year, month - 2, 1);
        return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-01`;
    }
}
