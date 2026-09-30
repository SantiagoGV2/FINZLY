import { FiltrosTransaccion, Transaction } from "./Transaction";

export interface TransactionPort {
    createTransaction(transaction: Omit<Transaction, "tra_id" | "tra_creado_en" | "tra_actualizado_en">): Promise<number>;
    updateTransaction(id: number, usuarioId: number, changes: Partial<Pick<Transaction, 'tra_descripcion' | 'tra_notas' | 'tra_fecha' | 'tra_monto'>>): Promise<boolean>;
    deleteTransaction(id: number, usuarioId: number): Promise<boolean>;
    getTransactionById(id: number, usuarioId: number): Promise<Transaction | null>;
    getTransactions(usuarioId: number, filtros?: FiltrosTransaccion): Promise<Transaction[]>;
}
