import { CategoryApplication } from "../../application/CategoryApplication";
import { Category } from '../../domain/Category';
import { Request, Response, request } from 'express';
import { CreateCategoryDto, UpdateCategoryDto } from "../dtos/Categories/category.dto";

const nameRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;

function validarDatosCategoria({ cat_nombre }: Partial<Category>) {
    if(cat_nombre && !nameRegex.test(cat_nombre.trim()))
        return "Nombre de categoría inválido";
    return null;
}

async function manejarRespuesta(response: Response, callback: () => Promise<any>): Promise<Response> {
    try{
        return await callback();
    }catch(error){
        return response.status(500).json({ message: "Error en el servidor" });
    }
}

export class CategoryController{
    private app: CategoryApplication;

    constructor(app: CategoryApplication){
        this.app = app;
    }

    async registerCategory(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const { cat_usuario_id, cat_nombre,  cat_tipo, cat_color, cat_icono }: CreateCategoryDto = request.body;
            const messageErrors = validarDatosCategoria({ cat_nombre });
            if(messageErrors) return response.status(400).json({ message: messageErrors });

            const category: Omit<Category, "cat_id"> = {
                cat_usuario_id: cat_usuario_id!,
                cat_nombre: cat_nombre!,
                cat_tipo: cat_tipo!,
                cat_color: cat_color!,
                cat_icono: cat_icono!,
                cat_activo: true
            };
            const categoryId = await this.app.createCategory(category);
            return response.status(201).json({ cat_id: categoryId });
        });
    }

    async updateCategory(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response , async () =>{
            const categoryId = parseInt(request.params.id);
            if(isNaN(categoryId)) return response.status(400).json({ message: "ID inválido"});

            const { cat_nombre, cat_tipo, cat_color, cat_icono }: UpdateCategoryDto = request.body;
            const messageErrors = validarDatosCategoria({ cat_nombre });
            if(messageErrors) return response.status(400).json({ message: messageErrors });

            const category = await this.app.updateCategory(categoryId, { cat_nombre, cat_tipo, cat_color, cat_icono });
            if(!category) return response.status(404).json({ message: "La categoría que intenta actualizar no existe"});

            return response.status(200).json({ message: "Categoria actualizada correctamente", category});
         });
    }

    async deleteCategory(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async () =>{
            const categoryId = parseInt(request.params.id);
            if(isNaN(categoryId)) return response.status(400).json({ message: "ID inválido"});

            const category = await this.app.deleteCategory(categoryId);
            if(!category) return response.status(404).json({ message: "La categoría que intenta eliminar no existe"});
            return response.status(200).json({ message: "Categoría eliminada correctamente", category });
        });
    }

    async getAllCategories(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const categories =  await this.app.getAllCategories();
            return response.status(200).json(categories);
        });
    }

    async getCategoryById(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const categoryId = parseInt(request.params.id);
            if(isNaN(categoryId)) return response.status(400).json({ message: "ID de categoria invalido"});
            const category = await this.app.getCategoryById(categoryId);
            if(!category) return response.status(404).json({ message: "Categoria no encontrada"});
            return response.status(200).json(category);
        });
    }

    async getCategoryByName(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const categoryName = request.params.name;
            const category = await this.app.getCategoryByName(categoryName);
            if(!category) return response.status(404).json({ message: "Categoria no encontrada"});
            return response.status(200).json(category);
        });
    }

    async getCategoryByType(request: Request, response: Response): Promise<Response>{
        return manejarRespuesta(response, async()=>{
            const categoryType = request.params.type;
            if(categoryType !== "ingreso" && categoryType !== "gasto")
                return response.status(400).json({ message: "Tipo de categoria invalido"});
            const categories = await this.app.getCategoryByType(categoryType);
            return response.status(200).json(categories);
        });
    }



}