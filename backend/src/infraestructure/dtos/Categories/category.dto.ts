export interface CreateCategoryDto {
    cat_usuario_id: number;
    cat_nombre: string;
    cat_tipo: "ingreso" | "gasto";
    cat_color: string;
    cat_icono: string;
}

export interface UpdateCategoryDto {
    cat_nombre?: string;
    cat_tipo?: "ingreso" | "gasto";
    cat_color?: string;
    cat_icono?: string;
}