import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "categorias", schema: "finzly" })
export class CategoryEntity {
    @PrimaryGeneratedColumn({ name: "cat_id" })
    cat_id!: number;

    @Index()
    @Column({ name: "cat_usuario_id", type: "int" })
    cat_usuario_id!: number;

    @Column({ name: "cat_nombre", type: "varchar", length: 50 })
    cat_nombre!: string;

    @Column({ name: "cat_tipo", type: "varchar", length: 10 })
    cat_tipo!: "ingreso" | "gasto";

    @Column({ name: "cat_color", type: "char", length: 7, default: "#9E9E9E" })
    cat_color!: string;

    @Column({ name: "cat_icono", type: "varchar", length: 50, default: "category" })
    cat_icono!: string;

    @Column({ name: "cat_archivada", type: "boolean", default: false })
    cat_archivada!: boolean;

    @Column({ name: "cat_creado_en", type: "timestamptz", default: () => "now()" })
    cat_creado_en!: Date;

    @Column({ name: "cat_actualizado_en", type: "timestamptz", default: () => "now()" })
    cat_actualizado_en!: Date;
}
