import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "transacciones", schema: "finzly" })
export class TransactionEntity {
    @PrimaryGeneratedColumn({ name: "tra_id" })
    tra_id!: number;

    @Index()
    @Column({ name: "tra_usuario_id", type: "int" })
    tra_usuario_id!: number;

    @Column({ name: "tra_tipo", type: "varchar", length: 15 })
    tra_tipo!: "ingreso" | "gasto" | "transferencia";

    @Column({ name: "tra_cuenta_id", type: "int" })
    tra_cuenta_id!: number;

    @Column({ name: "tra_cuenta_destino_id", type: "int", nullable: true })
    tra_cuenta_destino_id!: number | null;

    @Column({ name: "tra_categoria_id", type: "int", nullable: true })
    tra_categoria_id!: number | null;

    @Column({ name: "tra_monto", type: "numeric", precision: 14, scale: 2 })
    tra_monto!: string;

    @Column({ name: "tra_descripcion", type: "varchar", length: 255 })
    tra_descripcion!: string;

    @Column({ name: "tra_notas", type: "text", nullable: true })
    tra_notas!: string | null;

    @Column({ name: "tra_fecha", type: "date" })
    tra_fecha!: string;

    @Column({ name: "tra_pago_programado_id", type: "int", nullable: true })
    tra_pago_programado_id!: number | null;

    @Column({ name: "tra_creado_en", type: "timestamptz", default: () => "now()" })
    tra_creado_en!: Date;

    @Column({ name: "tra_actualizado_en", type: "timestamptz", default: () => "now()" })
    tra_actualizado_en!: Date;
}
