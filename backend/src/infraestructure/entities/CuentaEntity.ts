import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { TipoCuenta } from "../../domain/Cuenta";

@Entity({ name: "cuentas", schema: "finzly" })
export class CuentaEntity {
    @PrimaryGeneratedColumn({ name: "cue_id" })
    cue_id!: number;

    @Index()
    @Column({ name: "cue_usuario_id", type: "int" })
    cue_usuario_id!: number;

    @Column({ name: "cue_nombre", type: "varchar", length: 60 })
    cue_nombre!: string;

    @Column({ name: "cue_tipo", type: "varchar", length: 20 })
    cue_tipo!: TipoCuenta;

    @Column({ name: "cue_saldo_inicial", type: "numeric", precision: 14, scale: 2, default: 0 })
    cue_saldo_inicial!: string;

    @Column({ name: "cue_limite_credito", type: "numeric", precision: 14, scale: 2, nullable: true, default: null })
    cue_limite_credito!: string | null;

    @Column({ name: "cue_color", type: "char", length: 7, default: "#607D8B" })
    cue_color!: string;

    @Column({ name: "cue_icono", type: "varchar", length: 50, default: "account_balance_wallet" })
    cue_icono!: string;

    @Column({ name: "cue_incluir_en_total", type: "boolean", default: true })
    cue_incluir_en_total!: boolean;

    @Column({ name: "cue_archivada", type: "boolean", default: false })
    cue_archivada!: boolean;

    @Column({ name: "cue_creado_en", type: "timestamptz", default: () => "now()" })
    cue_creado_en!: Date;

    @Column({ name: "cue_actualizado_en", type: "timestamptz", default: () => "now()" })
    cue_actualizado_en!: Date;
}
