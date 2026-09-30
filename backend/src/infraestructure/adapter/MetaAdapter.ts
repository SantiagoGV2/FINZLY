import { Repository } from "typeorm";
import { AporteMeta, EstadoMeta, Meta, MetaConProgreso } from "../../domain/Meta";
import { CambiosMeta, MetaPort, NuevoAporte, NuevaMeta } from "../../domain/MetaPort";
import { AppDataSource } from "../config/con_data_base";
import { MetaEntity } from "../entities/MetaEntity";
import { AporteMetaEntity } from "../entities/AporteMetaEntity";

export class MetaAdapter implements MetaPort {

    private get repo(): Repository<MetaEntity> {
        return AppDataSource.getRepository(MetaEntity);
    }

    private get aporteRepo(): Repository<AporteMetaEntity> {
        return AppDataSource.getRepository(AporteMetaEntity);
    }

    private toDomain(entity: MetaEntity): Meta {
        return {
            met_id: entity.met_id,
            met_usuario_id: entity.met_usuario_id,
            met_nombre: entity.met_nombre,
            met_descripcion: entity.met_descripcion,
            met_monto_objetivo: entity.met_monto_objetivo,
            met_cuenta_id: entity.met_cuenta_id,
            met_color: entity.met_color,
            met_icono: entity.met_icono,
            met_imagen_url: entity.met_imagen_url,
            met_fecha_inicio: entity.met_fecha_inicio,
            met_fecha_objetivo: entity.met_fecha_objetivo,
            met_estado: entity.met_estado,
            met_prioridad: entity.met_prioridad,
            met_fecha_completada: entity.met_fecha_completada,
        };
    }

    private toAporteDomain(entity: AporteMetaEntity): AporteMeta {
        return {
            apm_id: entity.apm_id,
            apm_meta_id: entity.apm_meta_id,
            apm_usuario_id: entity.apm_usuario_id,
            apm_tipo: entity.apm_tipo,
            apm_monto: entity.apm_monto,
            apm_fecha: entity.apm_fecha,
            apm_nota: entity.apm_nota,
            apm_transaccion_id: entity.apm_transaccion_id,
        };
    }

    async create(data: NuevaMeta): Promise<number> {
        const entity = this.repo.create({
            met_usuario_id: data.met_usuario_id,
            met_nombre: data.met_nombre,
            met_descripcion: data.met_descripcion ?? null,
            met_monto_objetivo: data.met_monto_objetivo,
            met_cuenta_id: data.met_cuenta_id ?? null,
            met_color: data.met_color ?? "#4CAF50",
            met_icono: data.met_icono ?? "savings",
            met_imagen_url: data.met_imagen_url ?? null,
            met_fecha_objetivo: data.met_fecha_objetivo ?? null,
            met_prioridad: data.met_prioridad ?? 3,
            met_estado: "en_progreso",
            met_fecha_completada: null,
        });
        const saved = await this.repo.save(entity);
        return saved.met_id;
    }

    async update(id: number, usuarioId: number, changes: CambiosMeta): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { met_id: id, met_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async completar(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { met_id: id, met_usuario_id: usuarioId } });
        if (!existing) return false;
        existing.met_estado = 'completada';
        existing.met_fecha_completada = new Date();
        await this.repo.save(existing);
        return true;
    }

    async findById(id: number, usuarioId: number): Promise<MetaConProgreso | null> {
        const rows = await AppDataSource.query<MetaConProgreso[]>(
            `SELECT m.met_id, m.met_usuario_id, m.met_nombre, m.met_descripcion,
                    m.met_monto_objetivo, m.met_cuenta_id, m.met_color, m.met_icono,
                    m.met_imagen_url, m.met_fecha_inicio::text AS met_fecha_inicio,
                    m.met_fecha_objetivo::text AS met_fecha_objetivo,
                    m.met_estado, m.met_prioridad, m.met_fecha_completada,
                    v.monto_ahorrado, v.monto_restante, v.progreso,
                    v.objetivo_alcanzado, v.dias_restantes
             FROM finzly.vista_progreso_metas v
             JOIN finzly.metas m ON m.met_id = v.met_id
             WHERE v.met_id = $1 AND v.usuario_id = $2`,
            [id, usuarioId]
        );
        return rows[0] ?? null;
    }

    async findRaw(id: number, usuarioId: number): Promise<Meta | null> {
        const entity = await this.repo.findOne({ where: { met_id: id, met_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async findAll(usuarioId: number, estado?: EstadoMeta): Promise<MetaConProgreso[]> {
        const params: any[] = [usuarioId];
        let estadoFilter = '';
        if (estado) {
            params.push(estado);
            estadoFilter = `AND v.met_estado = $2`;
        }
        return AppDataSource.query<MetaConProgreso[]>(
            `SELECT m.met_id, m.met_usuario_id, m.met_nombre, m.met_descripcion,
                    m.met_monto_objetivo, m.met_cuenta_id, m.met_color, m.met_icono,
                    m.met_imagen_url, m.met_fecha_inicio::text AS met_fecha_inicio,
                    m.met_fecha_objetivo::text AS met_fecha_objetivo,
                    m.met_estado, m.met_prioridad, m.met_fecha_completada,
                    v.monto_ahorrado, v.monto_restante, v.progreso,
                    v.objetivo_alcanzado, v.dias_restantes
             FROM finzly.vista_progreso_metas v
             JOIN finzly.metas m ON m.met_id = v.met_id
             WHERE v.usuario_id = $1 ${estadoFilter}
             ORDER BY m.met_prioridad ASC, m.met_id ASC`,
            params
        );
    }

    async addAporte(data: NuevoAporte): Promise<number> {
        const entity = this.aporteRepo.create({
            apm_meta_id: data.apm_meta_id,
            apm_usuario_id: data.apm_usuario_id,
            apm_tipo: data.apm_tipo,
            apm_monto: data.apm_monto,
            apm_fecha: data.apm_fecha,
            apm_nota: data.apm_nota ?? null,
            apm_transaccion_id: data.apm_transaccion_id ?? null,
        });
        const saved = await this.aporteRepo.save(entity);
        return saved.apm_id;
    }

    async getAportes(metaId: number, usuarioId: number): Promise<AporteMeta[]> {
        const entities = await this.aporteRepo.find({
            where: { apm_meta_id: metaId, apm_usuario_id: usuarioId },
            order: { apm_fecha: "DESC", apm_id: "DESC" },
        });
        return entities.map(e => this.toAporteDomain(e));
    }

    async getMontoAhorrado(metaId: number, usuarioId: number): Promise<string> {
        const rows = await AppDataSource.query<{ monto_ahorrado: string }[]>(
            `SELECT COALESCE(monto_ahorrado, 0)::text AS monto_ahorrado
             FROM finzly.vista_progreso_metas
             WHERE met_id = $1 AND usuario_id = $2`,
            [metaId, usuarioId]
        );
        return rows[0]?.monto_ahorrado ?? '0';
    }
}
