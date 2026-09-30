import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { EstadoMeta } from "../../domain/Meta";

@Entity({ name: "metas", schema: "finzly" })
export class MetaEntity {
    @PrimaryGeneratedColumn({ name: "met_id" })
    met_id!: number;

    @Index()
    @Column({ name: "met_usuario_id", type: "int" })
    met_usuario_id!: number;

    @Column({ name: "met_nombre", type: "varchar", length: 100 })
    met_nombre!: string;

    @Column({ name: "met_descripcion", type: "text", nullable: true, default: null })
    met_descripcion!: string | null;

    @Column({ name: "met_monto_objetivo", type: "numeric", precision: 14, scale: 2 })
    met_monto_objetivo!: string;

    @Column({ name: "met_cuenta_id", type: "int", nullable: true, default: null })
    met_cuenta_id!: number | null;

    @Column({ name: "met_color", type: "char", length: 7, default: "#4CAF50" })
    met_color!: string;

    @Column({ name: "met_icono", type: "varchar", length: 50, default: "savings" })
    met_icono!: string;

    @Column({ name: "met_imagen_url", type: "varchar", length: 500, nullable: true, default: null })
    met_imagen_url!: string | null;

    @Column({ name: "met_fecha_inicio", type: "date", default: () => "current_date" })
    met_fecha_inicio!: string;

    @Column({ name: "met_fecha_objetivo", type: "date", nullable: true, default: null })
    met_fecha_objetivo!: string | null;

    @Column({ name: "met_estado", type: "varchar", length: 15, default: "en_progreso" })
    met_estado!: EstadoMeta;

    @Column({ name: "met_prioridad", type: "smallint", default: 3 })
    met_prioridad!: number;

    @Column({ name: "met_fecha_completada", type: "timestamptz", nullable: true, default: null })
    met_fecha_completada!: Date | null;

    @Column({ name: "met_creado_en", type: "timestamptz", default: () => "now()" })
    met_creado_en!: Date;

    @Column({ name: "met_actualizado_en", type: "timestamptz", default: () => "now()" })
    met_actualizado_en!: Date;
}
