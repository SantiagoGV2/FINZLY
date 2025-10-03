import { Repository } from "typeorm";
import { User } from '../../domain/User';
import { UserPort } from "../../domain/UserPort";
import { UserEntity } from '../entities/UserEntity';
import { AppDataSource } from "../config/con_data_base";

export class UserAdapter implements UserPort{

    private userRepository: Repository<UserEntity>;//cruds

    constructor(){
        this.userRepository = AppDataSource.getRepository(UserEntity);
    }

    private toDomain(user: UserEntity): User{
        return{
            usu_id: user.usu_id,
            usu_nombre: user.usu_nombre,
            usu_email: user.usu_email,
            usu_password: user.usu_password,
            usu_fecha_registro: user.usu_fecha_registro,
            usu_ultimo_acceso: user.usu_ultimo_acceso,
            usu_activo: user.usu_activo,
            usu_saldo_actual: user.usu_saldo_actual,
            usu_total_ingresos: user.usu_total_ingresos,
            usu_total_gastos: user.usu_total_gastos,
            usu_total_deudas: user.usu_total_deudas
        }
    }

    private toEntity (user: Omit<User, "usu_id">): UserEntity {
        const userEntity = new UserEntity();
        userEntity.usu_nombre = user.usu_nombre,
        userEntity.usu_email = user.usu_email,
        userEntity.usu_password = user.usu_password
        return userEntity;
    }

    async createUser(user: Omit<User, "usu_id">): Promise<number> {
        try {
            const newUSer = this.toEntity(user);
            const savedUser = await this.userRepository.save(newUSer);
            return savedUser.usu_id;
        } catch (error) {
            console.error("Error creating user", error);
            throw new Error("Error creating user");
        }
    }


    async updateUser(id: number, user: Partial<User>): Promise<boolean> { //opcionalese (partial)
       try {
        const existingUser = await this.userRepository.findOne({where:{usu_id:id}});
            if(!existingUser){//si no econtro nada
                throw new Error("User not found")//lanzamos la exepcion
            }
            //actualizamos las propiedades enviadas
            Object.assign(existingUser,{//asignar datos
                usu_nombre: user.usu_nombre ?? existingUser.usu_nombre, 
                usu_email: user.usu_email ?? existingUser.usu_email,
                usu_password: user.usu_password ?? existingUser.usu_password,
                usu_ultimo_acceso: user.usu_ultimo_acceso ?? existingUser.usu_ultimo_acceso,
            });//guardo los datos

            await this.userRepository.save(existingUser);
            return true;
       } catch (error) {
            console.error("Error updating user", error);
            throw new Error("Error updating user"); 
       }
    }

    async deleteUser(id: number): Promise<boolean> {
        try {
            const existingUser = await this.userRepository.findOne({where:{usu_id:id}});
            if(!existingUser){//si no econtro nada
                throw new Error("User not found")//lanzamos la exepcion
            }
            Object.assign(existingUser,{
                usu_activo:0
            });
            await this.userRepository.save(existingUser);
            return true;
        } catch (error) {
            console.error("Error deleting user", error);
            throw new Error("Error deleting user"); 
        }
    }

    async getAllUsers(): Promise<User[]> {
        try {
            const users = await this.userRepository.find();
            return users.map(this.toDomain)
        } catch (error) {
           console.error("Error fetching all users", error);
            throw new Error("Error fetching all users");
        }
    }

    async getUserById(id: number): Promise<User | null> {
        try {
            const userId = await this.userRepository.findOne({where:{usu_id:id}});
            return userId ? this.toDomain(userId): null;
        } catch (error) {
           console.error("Error fetching user by id", error);
            throw new Error("Error fetching user by id"); 
        }
    }

    async getUserByEmail(email: string): Promise<User | null> {
        try {
            const userEmail = await this.userRepository.findOne({where:{usu_email:email}});
            return userEmail ? this.toDomain(userEmail): null;
        } catch (error) {
           console.error("Error fetching user by email", error);
            throw new Error("Error fetching user by email"); 
        }
    }

}