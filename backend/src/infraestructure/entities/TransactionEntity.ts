import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({name:"transacciones", schema: "finzly"})
export class TransactionEntity{
    @PrimaryGeneratedColumn()
    tra_id!:number;

    @Column({type: "int", nullable: false})
    tra_usuario_id!:number;
    @Column({type: "int", nullable: false})
    tra_categoria_id!:number;
    @Column({type: "varchar", length:20})
    tra_tipo!:string;
    @Column ({type: "numeric", precision:12, scale:2})
    tra_monto!:number;
    @Column({type: "text"})
    tra_descripcion!:string;
    @Column({type: "date", default: () => "CURRENT_DATE"})
    tra_fecha_transaccion!:Date;
    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    tra_fecha_registro!:Date;
    @Column({type: "boolean", default: false})
    tra_recurrente!:boolean;
    @Column({type: "varchar", length:20})
    tra_frecuencia_recurrencia!:string;
    @Column({type: "text"})
    tra_notas!:string;
}