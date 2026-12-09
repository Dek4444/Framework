import { Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({name:'permissions'})
export class Permissions{
    @PrimaryGeneratedColumn('uuid')
        id: string;
    @Column({type: 'varchar', length: 65, unique: true})
        name: string;
    @Column({type: 'varchar',nullable: true})
        description: string | null;

    @CreateDateColumn({name: 'created_at'})
        createdAt: Date;
    
    @UpdateDateColumn({name: 'updated_at'})
        updatedAt: Date;
    
    @DeleteDateColumn({name: 'deleted_at', default: null})
        deletedAt: Date;
    
}