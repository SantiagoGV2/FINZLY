import { Request, Response, request } from 'express';
import { Transaction } from '../../domain/Transaction';
import { TransactionApplication } from '../../application/TransactionApplication';
import { CreateTransactionDto, UpdateTransactionDto } from '../dtos/Transactions/transaction.dto';

const tipoRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;
const montoRegex = /^\d+(\.\d{1,2})?$/;
const descripcionRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;
const frecuenciaRegex = /^(diaria|semanal|mensual|anual)$/;
const notasRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;

function validarDatosTrans({ type, amount, description, notes, recurrenceFrequency }: Partial<Transaction>) {
    if(type && !tipoRegex.test(type.trim()))
        throw new Error("Tipo de transacción inválido");
    if(amount && !montoRegex.test(amount.toString()))
        throw new Error("Monto de transacción inválido");
    if(description && !descripcionRegex.test(description.trim()))
        throw new Error("Descripción de transacción inválida");
    if(notes && !notasRegex.test(notes.trim()))
        throw new Error("Notas de transacción inválidas");
    if(recurrenceFrequency && !frecuenciaRegex.test(recurrenceFrequency))
        throw new Error("Frecuencia de recurrencia inválida");
}

async function manejarRespuesta(response: Response, callback: () => Promise<any>): Promise<Response> {
    try{
        return await callback();
    }catch(error){
        return response.status(500).json({ message: "Error en el servidor" });
    }
}

export class TransactionController{
    private app: TransactionApplication;

    constructor(app: TransactionApplication){
        this.app = app;
    }

    async registerTransaction(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async() =>{
            const { userId, categoryId, type, amount, description, transactionDate, registrationDate, isRecurrent, recurrenceFrequency, notes }: CreateTransactionDto = request.body;
            try{
                validarDatosTrans({ type, amount, description, notes, recurrenceFrequency });
            }catch(error: any){
                return response.status(400).json({ message: error.message });
            }
            const transaction: Omit<Transaction, "tra_id"> = {
                userId: userId!,
                categoryId: categoryId!,
                type: type!,
                amount: amount!,
                description: description!,
                transactionDate: transactionDate!,
                registrationDate: registrationDate!,
                isRecurrent: isRecurrent!,
                recurrenceFrequency: recurrenceFrequency!,
                notes: notes!
            };
            const transactionId = await this.app.createTransaction(transaction);
            return response.status(201).json({ tra_id: transactionId });

        });
    }

    async updateTransaction(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const transactionId = parseInt(request.params.id);
            if(isNaN(transactionId)) return response.status(400).json({ message: "ID invalido"});

            const { type, amount, description, notes, recurrenceFrequency } : UpdateTransactionDto = request.body;
            try{
                validarDatosTrans({ type, amount, description, notes, recurrenceFrequency });
            }catch(error: any){
                return response.status(400).json({ message: error.message });
            }

            const transaction = await this.app.updateTransaction(transactionId, { type, amount, description, notes, recurrenceFrequency });
            if(!transaction) return response.status(404).json({ message: "La transacción que intenta actualizar no existe"});

            return response.status(200).json({ message: "Transacción actualizada correctamente", transaction});
        });
    }

    async deleteTransaction(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const transactionId = parseInt(request.params.id);
            if(isNaN(transactionId)) return response.status(400).json({ message: "ID inválido"});
            const transaction = await this.app.deleteTransaction(transactionId);
            if(!transaction) return response.status(404).json({ message: "La transacción que intenta eliminar no existe"});
            return response.status(200).json({ message: "Transacción eliminada correctamente", transaction });
        });
    }

    async getAllTransactions(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const transactions =  await this.app.getAllTransactions();
            return response.status(200).json(transactions);
        });
    }

    async getTransactionById(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const transactionId = parseInt(request.params.id);
            if(isNaN(transactionId)) return response.status(400).json({ message: "ID de transacción inválido"});
            const transaction = await this.app.getTransactionById(transactionId);
            if(!transaction) return response.status(404).json({ message: "Transacción no encontrada"});
            return response.status(200).json(transaction);
        });
    }

    async getTransactionsByUserId(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const userId = parseInt(request.params.userId);
            if(isNaN(userId)) return response.status(400).json({ message: "ID de usuario inválido"});
            const transactions = await this.app.getTransactionsByUserId(userId);
            return response.status(200).json(transactions);
        });
    }
}