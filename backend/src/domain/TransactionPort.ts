import { Transaction } from "./Transaction";

export interface TransactionPort{
    createTransaction(transaction: Omit<Transaction, "tra_id">): Promise<number>;
    updateTransaction(id:number, transaction: Partial<Transaction>):Promise<boolean>;
    deleteTransaction(id:number):Promise<boolean>;
    getAllTransactions(): Promise<Transaction[]>;
    getTransactionById(id:number): Promise<Transaction | null>;
    getTransactionsByUserId(userId:number): Promise<Transaction[]>;
}