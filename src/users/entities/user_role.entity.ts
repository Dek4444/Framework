import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Role } from "../../role/entities/role.entity.js";
import { Users } from "./user.entity.js";

@Entity({name:'user_role'})
@Unique(['userId', 'roleId'])
export class UserRole{
    @PrimaryGeneratedColumn('uuid')
        id: string;
    
    @Column({ name: 'user_id', type: 'uuid' })
        userId: string;

    @Column({ name: 'role_id', type: 'uuid' })
        roleId: string;

    @ManyToOne(() => Users, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
        user: Users;

    @ManyToOne(() => Role, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'role_id' })
        role: Role;
}