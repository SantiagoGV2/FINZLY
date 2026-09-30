import { Repository } from "typeorm";
import { FiltrosTransaccion, Transaction } from "../../domain/Transaction";
import { TransactionPort } from "../../domain/TransactionPort";
import { TransactionEntity } from "../entities/TransactionEntity";
import { AppDataSource } from "../config/con_data_base";

export class TransactionAdapter implements TransactionPort {

    private get repo(): Repository<TransactionEntity> {
        return AppDataSource.getRepository(TransactionEntity);
    }

    private toDomain(entity: TransactionEntity): Transaction {
        return {
            tra_id: entity.tra_id,
            tra_usuario_id: entity.tra_usuario_id,
            tra_tipo: entity.tra_tipo,
            tra_cuenta_id: entity.tra_cuenta_id,
            tra_cuenta_destino_id: entity.tra_cuenta_destino_id,
            tra_categoria_id: entity.tra_categoria_id,
            tra_monto: entity.tra_monto,
            tra_descripcion: entity.tra_descripcion,
            tra_notas: entity.tra_notas,
            tra_fecha: entity.tra_fecha,
            tra_pago_programado_id: entity.tra_pago_programado_id,
            tra_creado_en: entity.tra_creado_en,
            tra_actualizado_en: entity.tra_actualizado_en,
        };
    }

    async createTransaction(data: Omit<Transaction, "tra_id" | "tra_creado_en" | "tra_actualizado_en">): Promise<number> {
        const entity = this.repo.create({
            tra_usuario_id: data.tra_usuario_id,
            tra_tipo: data.tra_tipo,
            tra_cuenta_id: data.tra_cuenta_id,
            tra_cuenta_destino_id: data.tra_cuenta_destino_id ?? null,
            tra_categoria_id: data.tra_categoria_id ?? null,
            tra_monto: data.tra_monto,
            tra_descripcion: data.tra_descripcion,
            tra_notas: data.tra_notas ?? null,
            tra_fecha: data.tra_fecha,
            tra_pago_programado_id: data.tra_pago_programado_id ?? null,
        });
        const saved = await this.repo.save(entity);
        return saved.tra_id;
    }

    async updateTransaction(id: number, usuarioId: number, changes: Partial<Pick<Transaction, 'tra_descripcion' | 'tra_notas' | 'tra_fecha' | 'tra_monto'>>): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { tra_id: id, tra_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async deleteTransaction(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { tra_id: id, tra_usuario_id: usuarioId } });
        if (!existing) return false;
        await this.repo.remove(existing);
        return true;
    }

    async getTransactionById(id: number, usuarioId: number): Promise<Transaction | null> {
        const entity = await this.repo.findOne({ where: { tra_id: id, tra_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async getTransactions(usuarioId: number, filtros?: FiltrosTransaccion): Promise<Transaction[]> {
        const qb = this.repo.createQueryBuilder("t")
            .where("t.tra_usuario_id = :usuarioId", { usuarioId })
            .orderBy("t.tra_fecha", "DESC")
            .addOrderBy("t.tra_id", "DESC");

        if (filtros?.tipo) qb.andWhere("t.tra_tipo = :tipo", { tipo: filtros.tipo });
        if (filtros?.cuenta_id) qb.andWhere("t.tra_cuenta_id = :cuentaId", { cuentaId: filtros.cuenta_id });
        if (filtros?.categoria_id) qb.andWhere("t.tra_categoria_id = :catId", { catId: filtros.categoria_id });
        if (filtros?.desde) qb.andWhere("t.tra_fecha >= :desde", { desde: filtros.desde });
        if (filtros?.hasta) qb.andWhere("t.tra_fecha <= :hasta", { hasta: filtros.hasta });
        if (filtros?.limite) qb.limit(filtros.limite);
        if (filtros?.offset) qb.offset(filtros.offset);

        const entities = await qb.getMany();
        return entities.map(e => this.toDomain(e));
    }
}
