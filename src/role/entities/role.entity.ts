import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { RolePermission } from "../../permissions/entities/role_permissions.entity.js";

@Entity({name:'role'})
export class Role{
    @PrimaryGeneratedColumn('uuid')
        id: string;
    @Column({type: 'varchar', length: 65, unique: true})
        name: string;
        
    @Column({type: 'varchar',nullable: true})
        description: string | null;
    
    @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
        rolePermissions: RolePermission[];

    @CreateDateColumn({name: 'created_at'})
        createdAt: Date;
    
    @UpdateDateColumn({name: 'updated_at'})
        updatedAt: Date;
    
    @DeleteDateColumn({name: 'deleted_at', default: null})
        deletedAt: Date;
    
}