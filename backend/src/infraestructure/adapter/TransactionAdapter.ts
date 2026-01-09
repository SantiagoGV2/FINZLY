import { Repository } from "typeorm";
import { Transaction } from "../../domain/Transaction";
import { TransactionPort } from "../../domain/TransactionPort";
import { TransactionEntity } from "../entities/TransactionEntity";
import { AppDataSource } from "../config/con_data_base";

export class TransactionAdapter implements TransactionPort{

    private transactionRepository: Repository<TransactionEntity>;

    constructor(){
        this.transactionRepository = AppDataSource.getRepository(TransactionEntity)
    }

    private toDomain(transaction: TransactionEntity): Transaction{
        return{
            tra_id: transaction.tra_id,
            userId: transaction.tra_usuario_id,
            categoryId: transaction.tra_categoria_id,
            type: transaction.tra_tipo,
            amount: transaction.tra_monto,
            description: transaction.tra_descripcion,
            transactionDate: transaction.tra_fecha_transaccion,
            registrationDate: transaction.tra_fecha_registro,
            isRecurrent: transaction.tra_recurrente,
            recurrenceFrequency: transaction.tra_frecuencia_recurrencia,
            notes: transaction.tra_notas
        }
    }

    private toEntity(transaction: Omit<Transaction, "tra_id">): TransactionEntity{
        const transactionEntity = new TransactionEntity();
        transactionEntity.tra_usuario_id = transaction.userId;
        transactionEntity.tra_categoria_id = transaction.categoryId;
        transactionEntity.tra_tipo = transaction.type;
        transactionEntity.tra_monto = transaction.amount;
        transactionEntity.tra_descripcion = transaction.description;
        transactionEntity.tra_fecha_transaccion = transaction.transactionDate;
        transactionEntity.tra_fecha_registro = transaction.registrationDate;
        transactionEntity.tra_recurrente = transaction.isRecurrent;
        transactionEntity.tra_frecuencia_recurrencia = transaction.recurrenceFrequency;
        transactionEntity.tra_notas = transaction.notes;
        return transactionEntity;
    }

    async createTransaction(transaction: Omit<Transaction, "tra_id">): Promise<number> {
        try{
            const newTransaction = this.toEntity(transaction);
            const savedTransaction = await this.transactionRepository.save(newTransaction);
            return savedTransaction.tra_id;
        }catch (error){
            console.error("Error creating transaction", error);
            throw new Error("Error creating transaction");
        }
    }

    async updateTransaction(id: number, transaction: Partial<Transaction>): Promise<boolean> {
        try{
            const esxistingTrasanction = await this.transactionRepository.findOne({where:{tra_id:id}});
            if(!esxistingTrasanction){
                throw new Error("Transaction not found");
            }

            Object.assign(esxistingTrasanction,{
                tra_usuario_id: transaction.userId ?? esxistingTrasanction.tra_usuario_id,
                tra_categoria_id: transaction.categoryId ?? esxistingTrasanction.tra_categoria_id,
                tra_tipo: transaction.type ?? esxistingTrasanction.tra_tipo,
                tra_monto: transaction.amount ?? esxistingTrasanction.tra_monto,
                tra_descripcion: transaction.description ?? esxistingTrasanction.tra_descripcion,
                tra_fecha_transaccion: transaction.transactionDate ?? esxistingTrasanction.tra_fecha_transaccion,
                tra_fecha_registro: transaction.registrationDate ?? esxistingTrasanction.tra_fecha_registro,
                tra_recurrente: transaction.isRecurrent ?? esxistingTrasanction.tra_recurrente,
                tra_frecuencia_recurrencia: transaction.recurrenceFrequency ?? esxistingTrasanction.tra_frecuencia_recurrencia,
                tra_notas: transaction.notes ?? esxistingTrasanction.tra_notas
            });

            await this.transactionRepository.save(esxistingTrasanction);
            return true;
        }catch (error){
            console.error("Error updating transaction", error);
            throw new Error("Error updating transaction");
        }
    }

    async deleteTransaction(id: number): Promise<boolean> {
        try {
            const existingTransaction = await this.transactionRepository.findOne({where:{tra_id:id}});
            if(!existingTransaction){
                throw new Error("Transaction not found");
            }
            await this.transactionRepository.remove(existingTransaction);
            return true;
        } catch (error) {
            console.error("Error deleting transaction", error);
            throw new Error("Error deleting transaction"); 
        }
    }

    async getAllTransactions(): Promise<Transaction[]> {
        try {
            const transactions = await this.transactionRepository.find();
            return transactions.map(this.toDomain);
        } catch (error) {
            console.error("Error fetching transactions", error);
            throw new Error("Error fetching transactions");
        }
        
    }

    async getTransactionById(id: number): Promise<Transaction | null> {
        try {
            const transactionId = await this.transactionRepository.findOne({where:{tra_id:id}});
            return transactionId ? this.toDomain(transactionId): null;
        } catch (error) {
            console.error("Error fetching transaction by ID", error);
            throw new Error("Error fetching transaction by ID");
        }
    }
    async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
        try {
            const transactionUserId = await this.transactionRepository.findOne({where:{tra_usuario_id:userId}});
            return transactionUserId ? [this.toDomain(transactionUserId)]: [];
        } catch (error) {
            console.error("Error fetching transaction by userId", error);
            throw new Error("Error fetching transaction by userId");
        }
    }

}