import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Role } from "../../role/entities/role.entity.js";
import { Permissions } from "./permissions.entity.js";

// tabel penghubung role (N) <-> (N) permissions
@Entity({name:'role_permission'})
@Unique(['roleId', 'permissionId'])
export class RolePermission{
    @PrimaryGeneratedColumn('uuid')
        id: string;

    @Column({ name: 'role_id', type: 'uuid' })
        roleId: string;

    @Column({ name: 'permission_id', type: 'uuid' })
        permissionId: string;

    @ManyToOne(() => Role, (role) => role.rolePermissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'role_id' })
        role: Role;

    @ManyToOne(() => Permissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'permission_id' })
        permission: Permissions;
}