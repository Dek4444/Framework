import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleService } from './role.service.js';
import { RoleController } from './role.controller.js';
import { UserRoleController } from './user-role.controller.js';
import { Role } from './entities/role.entity.js';
import { Permissions } from '../permissions/entities/permissions.entity.js';
import { RolePermission } from '../permissions/entities/role_permissions.entity.js';
import { Users } from '../users/entities/user.entity.js';
import { UserRole } from '../users/entities/user_role.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permissions, RolePermission, Users, UserRole]),
  ],
  providers: [RoleService],
  controllers: [RoleController, UserRoleController],
  exports: [RoleService],
})
export class RoleModule {}