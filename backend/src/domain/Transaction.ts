export interface Transaction{
    tra_id: number;
    userId: number;
    categoryId: number;
    type: string;
    amount: number;
    description: string;
    transactionDate: Date;
    registrationDate: Date;
    isRecurrent: boolean;
    recurrenceFrequency: string;
    notes: string;
}