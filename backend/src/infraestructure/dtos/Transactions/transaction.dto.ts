import { TipoTransaccion } from "../../../domain/Transaction";

export interface CreateTransactionDto {
    tipo: TipoTransaccion;
    cuenta_id: number;
    cuenta_destino_id?: number;
    categoria_id?: number;
    monto: string;
    descripcion: string;
    notas?: string;
    fecha: string;
}

export interface UpdateTransactionDto {
    descripcion?: string;
    notas?: string;
    fecha?: string;
    monto?: string;
}
