import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { RoleService } from './role.service.js';
import { AssignRoleDto } from '../users/dto/assign-role.dto.js';

@Controller('user')
export class UserRoleController {
  constructor(private readonly roleService: RoleService) {}

  // POST /user/:id/assign-role  { "role": "<uuid>" }
  @Post(':id/assign-role')
  assignRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignRoleDto,
  ) {
    return this.roleService.assignRoleToUser(id, dto);
  }
}