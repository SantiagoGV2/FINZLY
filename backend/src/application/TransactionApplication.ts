import { FiltrosTransaccion, Transaction, TipoTransaccion } from "../domain/Transaction";
import { TransactionPort } from "../domain/TransactionPort";

export class TransactionApplication {
    private port: TransactionPort;

    constructor(port: TransactionPort) {
        this.port = port;
    }

    async createTransaction(usuarioId: number, data: {
        tipo: TipoTransaccion;
        cuenta_id: number;
        cuenta_destino_id?: number;
        categoria_id?: number;
        monto: string;
        descripcion: string;
        notas?: string;
        fecha: string;
        pago_programado_id?: number;
    }): Promise<number> {
        if (data.tipo === "transferencia") {
            if (!data.cuenta_destino_id) throw new Error("Transferencia requiere cuenta destino");
            if (data.cuenta_destino_id === data.cuenta_id) throw new Error("La cuenta destino debe ser diferente a la cuenta origen");
            if (data.categoria_id) throw new Error("Las transferencias no llevan categoría");
        } else {
            if (!data.categoria_id) throw new Error("Ingreso y gasto requieren categoría");
            if (data.cuenta_destino_id) throw new Error("Solo las transferencias tienen cuenta destino");
        }

        return this.port.createTransaction({
            tra_usuario_id: usuarioId,
            tra_tipo: data.tipo,
            tra_cuenta_id: data.cuenta_id,
            tra_cuenta_destino_id: data.cuenta_destino_id ?? null,
            tra_categoria_id: data.categoria_id ?? null,
            tra_monto: data.monto,
            tra_descripcion: data.descripcion,
            tra_notas: data.notas ?? null,
            tra_fecha: data.fecha,
            tra_pago_programado_id: data.pago_programado_id ?? null,
        });
    }

    async updateTransaction(id: number, usuarioId: number, changes: Partial<Pick<Transaction, 'tra_descripcion' | 'tra_notas' | 'tra_fecha' | 'tra_monto'>>): Promise<boolean> {
        const existing = await this.port.getTransactionById(id, usuarioId);
        if (!existing) throw new Error("Transacción no encontrada");
        return this.port.updateTransaction(id, usuarioId, changes);
    }

    async deleteTransaction(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.port.getTransactionById(id, usuarioId);
        if (!existing) throw new Error("Transacción no encontrada");
        return this.port.deleteTransaction(id, usuarioId);
    }

    async getTransactionById(id: number, usuarioId: number): Promise<Transaction | null> {
        return this.port.getTransactionById(id, usuarioId);
    }

    async getTransactions(usuarioId: number, filtros?: FiltrosTransaccion): Promise<Transaction[]> {
        return this.port.getTransactions(usuarioId, filtros);
    }
}
