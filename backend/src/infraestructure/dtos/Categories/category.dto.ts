export interface CreateCategoryDto {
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
