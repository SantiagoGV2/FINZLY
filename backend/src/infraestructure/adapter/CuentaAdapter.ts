import { Repository } from "typeorm";
import { CuentaConSaldo } from "../../domain/Cuenta";
import { CambiosCuenta, CuentaPort, NuevaCuenta } from "../../domain/CuentaPort";
import { AppDataSource } from "../config/con_data_base";
import { CuentaEntity } from "../entities/CuentaEntity";

export class CuentaAdapter implements CuentaPort {

    private get repo(): Repository<CuentaEntity> {
        return AppDataSource.getRepository(CuentaEntity);
    }

    async create(data: NuevaCuenta): Promise<number> {
        const entity = this.repo.create({
            cue_usuario_id: data.cue_usuario_id,
            cue_nombre: data.cue_nombre,
            cue_tipo: data.cue_tipo,
            cue_saldo_inicial: data.cue_saldo_inicial,
            cue_limite_credito: data.cue_limite_credito ?? null,
            cue_color: data.cue_color,
            cue_icono: data.cue_icono,
            cue_incluir_en_total: data.cue_incluir_en_total,
            cue_archivada: false,
        });
        const saved = await this.repo.save(entity);
        return saved.cue_id;
    }

    async update(id: number, usuarioId: number, changes: CambiosCuenta): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { cue_id: id, cue_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async archive(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { cue_id: id, cue_usuario_id: usuarioId } });
        if (!existing) return false;
        existing.cue_archivada = true;
        await this.repo.save(existing);
        return true;
    }

    async findById(id: number, usuarioId: number): Promise<CuentaConSaldo | null> {
        const rows = await AppDataSource.query<CuentaConSaldo[]>(
            `SELECT c.cue_id, c.cue_usuario_id, c.cue_nombre, c.cue_tipo,
                    c.cue_saldo_inicial, c.cue_limite_credito, c.cue_color, c.cue_icono,
                    c.cue_incluir_en_total, c.cue_archivada, v.saldo_actual
             FROM finzly.vista_saldo_cuentas v
             JOIN finzly.cuentas c ON c.cue_id = v.cue_id
             WHERE v.cue_id = $1 AND v.usuario_id = $2`,
            [id, usuarioId]
        );
        return rows[0] ?? null;
    }

    async findAll(usuarioId: number, incluirArchivadas = false): Promise<CuentaConSaldo[]> {
        return AppDataSource.query<CuentaConSaldo[]>(
            `SELECT c.cue_id, c.cue_usuario_id, c.cue_nombre, c.cue_tipo,
                    c.cue_saldo_inicial, c.cue_limite_credito, c.cue_color, c.cue_icono,
                    c.cue_incluir_en_total, c.cue_archivada, v.saldo_actual
             FROM finzly.vista_saldo_cuentas v
             JOIN finzly.cuentas c ON c.cue_id = v.cue_id
             WHERE v.usuario_id = $1
               AND ($2 OR NOT v.cue_archivada)
             ORDER BY c.cue_nombre`,
            [usuarioId, incluirArchivadas]
        );
    }

    async hasTransactions(id: number, usuarioId: number): Promise<boolean> {
        const rows = await AppDataSource.query<{ count: string }[]>(
            `SELECT COUNT(*)::text AS count
             FROM finzly.transacciones
             WHERE tra_usuario_id = $1
               AND (tra_cuenta_id = $2 OR tra_cuenta_destino_id = $2)`,
            [usuarioId, id]
        );
        return parseInt(rows[0].count) > 0;
    }
}
