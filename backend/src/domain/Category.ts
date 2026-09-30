export interface Category {
    cat_id: number;
    cat_usuario_id: number;
    cat_nombre: string;
    cat_tipo: "ingreso" | "gasto";
    cat_color: string;
    cat_icono: string;
    cat_archivada: boolean;
}
