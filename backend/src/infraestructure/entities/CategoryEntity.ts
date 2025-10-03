import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({name:"categorias"})
export class CategoryEntity{
    @PrimaryGeneratedColumn()
    cat_id!:number;

    @Column({type: "int", unique:true})
    cat_usuario_id!:number;
    @Column({type: "varchar", length:50, unique:true})
    cat_nombre!:string;
    @Column({type: "varchar", length:20, unique:true})
    cat_tipo!: "ingreso" | "gasto";
    @Column({type: "varchar", length:7})
    cat_color!:string;
    @Column({type: "varchar", length:50})
    cat_icono!:string;
    @Column({type: "boolean", default:true})
    cat_activo!:boolean;
}