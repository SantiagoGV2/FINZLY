import { Transaction } from "../domain/Transaction";
import { TransactionPort } from "../domain/TransactionPort";


export class TransactionApplication{
    private port: TransactionPort;

    constructor(port: TransactionPort){
        this.port = port;
    }

    async createTransaction(transaction:Omit<Transaction, "tra_id">): Promise<number>{
        return await this.port.createTransaction(transaction);
    }

    async updateTransaction(id:number, transaction: Partial<Transaction>): Promise<boolean>{
        const existingTransaction = await this.port.getTransactionById(id);
        if(!existingTransaction){
            throw new Error("La transacción no existe");
        }

        return await this.port.updateTransaction(id, transaction);
    }

    async deleteTransaction(id:number): Promise<boolean>{
        const existingTrasaction = await this.port.getTransactionById(id);
        if(!existingTrasaction){
            throw new Error("No se encontro la transacion")
        }
        return await this.port.deleteTransaction(id);
    }

    async getAllTransactions(): Promise<Transaction[]>{
        return await this.port.getAllTransactions();
    }

    async getTransactionById(id:number): Promise<Transaction | null>{
        return await this.port.getTransactionById(id);
    }

    async getTransactionsByUserId(userId:number): Promise<Transaction[]>{
        return await this.port.getTransactionsByUserId(userId);
    }
}