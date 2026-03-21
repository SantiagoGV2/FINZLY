export interface CreateTransactionDto {
    userId: number;
    categoryId: number;
    amount: number;
    type: string;
    description: string;
    transactionDate: Date;
    registrationDate: Date;
    isRecurrent: boolean;
    recurrenceFrequency: "diaria" | "semanal" | "mensual" | "anual";
    notes: string;
}

export interface UpdateTransactionDto {
    type?: string;
    amount?: number;
    description?: string;
    transactionDate?: Date;
    recurrenceFrequency?: "diaria" | "semanal" | "mensual" | "anual";
    notes?: string;
}