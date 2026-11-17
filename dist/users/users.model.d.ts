import { Model } from 'sequelize-typescript';
import type { Optional } from 'sequelize';
import { UserRole } from '../common/enums/user-role.enum';
import { Products } from "src/products/products.model";
export type UsersAttributes = {
    id: number;
    code: string;
    name: string;
    phone: string;
    email: string;
    role: UserRole;
    password: string;
    canLogin: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
};
export type UsersCreationAttributes = Optional<UsersAttributes, 'id' | 'role' | 'canLogin' | 'createdAt' | 'updatedAt' | 'deletedAt'>;
export declare class Users extends Model<UsersAttributes, UsersCreationAttributes> {
    id: number;
    code: string;
    name: string;
    phone: string;
    email: string;
    role: UserRole;
    password: string;
    canLogin: boolean;
    ownedProducts: Products[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
