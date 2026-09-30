import { FrecuenciaPago, PagoProgramado } from "../domain/PagoProgramado";
import { CambiosPagoProgramado, NuevoPagoProgramado, PagoProgramadoPort, RegistroResult } from "../domain/PagoProgramadoPort";

export class PagoProgramadoApplication {
    constructor(private port: PagoProgramadoPort) {}

    async create(usuarioId: number, data: Omit<NuevoPagoProgramado, 'pap_usuario_id'>): Promise<number> {
        const proximaFecha = data.pap_proxima_fecha ?? data.pap_fecha_inicio ?? this.hoy();
        return this.port.create({ ...data, pap_usuario_id: usuarioId, pap_proxima_fecha: proximaFecha });
    }

    async update(id: number, usuarioId: number, changes: CambiosPagoProgramado): Promise<boolean> {
        const pago = await this.port.findById(id, usuarioId);
        if (!pago) throw new Error("Pago programado no encontrado");
        return this.port.update(id, usuarioId, changes);
    }

    async delete(id: number, usuarioId: number): Promise<boolean> {
        const pago = await this.port.findById(id, usuarioId);
        if (!pago) throw new Error("Pago programado no encontrado");
        return this.port.delete(id, usuarioId);
    }

    async findById(id: number, usuarioId: number): Promise<PagoProgramado | null> {
        return this.port.findById(id, usuarioId);
    }

    async findAll(usuarioId: number, soloActivos?: boolean): Promise<PagoProgramado[]> {
        return this.port.findAll(usuarioId, soloActivos);
    }

    async registrarAhora(id: number, usuarioId: number): Promise<RegistroResult> {
        const pago = await this.port.findById(id, usuarioId);
        if (!pago) throw new Error("Pago programado no encontrado");
        if (!pago.pap_activo) throw new Error("El pago programado está inactivo");

        const nuevaFecha = this.calcularProximaFecha(pago.pap_proxima_fecha, pago.pap_frecuencia);
        const activo = pago.pap_fecha_fin ? nuevaFecha <= pago.pap_fecha_fin : true;

        return this.port.registrarAhora(id, usuarioId, nuevaFecha, activo);
    }

    private calcularProximaFecha(fechaActual: string, frecuencia: FrecuenciaPago): string {
        const d = new Date(fechaActual + 'T12:00:00Z');
        switch (frecuencia) {
            case 'diaria':      d.setUTCDate(d.getUTCDate() + 1); break;
            case 'semanal':     d.setUTCDate(d.getUTCDate() + 7); break;
            case 'quincenal':   d.setUTCDate(d.getUTCDate() + 15); break;
            case 'mensual':     d.setUTCMonth(d.getUTCMonth() + 1); break;
            case 'bimestral':   d.setUTCMonth(d.getUTCMonth() + 2); break;
            case 'trimestral':  d.setUTCMonth(d.getUTCMonth() + 3); break;
            case 'semestral':   d.setUTCMonth(d.getUTCMonth() + 6); break;
            case 'anual':       d.setUTCFullYear(d.getUTCFullYear() + 1); break;
        }
        return d.toISOString().slice(0, 10);
    }

    private hoy(): string {
        return new Date().toISOString().slice(0, 10);
    }
}
