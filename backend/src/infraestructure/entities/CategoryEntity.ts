import { Column, Entity, PrimaryGeneratedColumn, Unique, Index } from "typeorm";

@Entity({name:"categorias", schema: "finzly"})
@Unique("uq_cat_usuario_nombre_tipo", ["cat_usuario_id", "cat_nombre", "cat_tipo"])
export class CategoryEntity{
    @PrimaryGeneratedColumn()
    cat_id!:number;

    @Index()
    @Column({type: "int"})
    cat_usuario_id!:number;
    @Column({type: "varchar", length:50})
    cat_nombre!:string;
    @Column({type: "varchar", length:20})
    cat_tipo!: "ingreso" | "gasto";
    @Column({type: "varchar", length:7})
    cat_color!:string;
    @Column({type: "varchar", length:50})
    cat_icono!:string;
    @Column({type: "boolean", default:true})
    cat_activo!:boolean;
}