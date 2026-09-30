import { AporteMeta, MetaConProgreso, TipoAporte } from "../domain/Meta";
import { CambiosMeta, MetaPort, NuevoAporte, NuevaMeta } from "../domain/MetaPort";
import Decimal from "decimal.js";

export class MetaApplication {
    constructor(private port: MetaPort) {}

    async create(usuarioId: number, data: Omit<NuevaMeta, 'met_usuario_id'>): Promise<number> {
        return this.port.create({ ...data, met_usuario_id: usuarioId });
    }

    async update(id: number, usuarioId: number, changes: CambiosMeta): Promise<boolean> {
        const meta = await this.port.findRaw(id, usuarioId);
        if (!meta) throw new Error("Meta no encontrada");
        if (meta.met_estado === 'completada' || meta.met_estado === 'cancelada') {
            throw new Error("No se puede modificar una meta completada o cancelada");
        }
        return this.port.update(id, usuarioId, changes);
    }

    async completar(id: number, usuarioId: number): Promise<boolean> {
        const meta = await this.port.findRaw(id, usuarioId);
        if (!meta) throw new Error("Meta no encontrada");
        if (meta.met_estado === 'completada') throw new Error("La meta ya está completada");
        if (meta.met_estado === 'cancelada') throw new Error("No se puede completar una meta cancelada");
        return this.port.completar(id, usuarioId);
    }

    async findById(id: number, usuarioId: number): Promise<MetaConProgreso | null> {
        return this.port.findById(id, usuarioId);
    }

    async findAll(usuarioId: number, estado?: string): Promise<MetaConProgreso[]> {
        const estadosValidos = ['en_progreso', 'pausada', 'completada', 'cancelada'];
        if (estado && !estadosValidos.includes(estado)) {
            throw new Error("Estado inválido");
        }
        return this.port.findAll(usuarioId, estado as any);
    }

    async addAporte(usuarioId: number, metaId: number, data: Omit<NuevoAporte, 'apm_meta_id' | 'apm_usuario_id'>): Promise<number> {
        const meta = await this.port.findRaw(metaId, usuarioId);
        if (!meta) throw new Error("Meta no encontrada");
        if (meta.met_estado === 'completada' || meta.met_estado === 'cancelada') {
            throw new Error("No se puede registrar movimientos en una meta completada o cancelada");
        }

        if (data.apm_tipo === 'retiro') {
            const ahorrado = await this.port.getMontoAhorrado(metaId, usuarioId);
            if (new Decimal(data.apm_monto).greaterThan(new Decimal(ahorrado))) {
                throw new Error("No se puede retirar más de lo ahorrado");
            }
        }

        return this.port.addAporte({ ...data, apm_meta_id: metaId, apm_usuario_id: usuarioId });
    }

    async getAportes(metaId: number, usuarioId: number): Promise<AporteMeta[]> {
        const meta = await this.port.findRaw(metaId, usuarioId);
        if (!meta) throw new Error("Meta no encontrada");
        return this.port.getAportes(metaId, usuarioId);
    }
}
