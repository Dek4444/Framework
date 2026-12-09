import { Test, TestingModule } from '@nestjs/testing';
import { UserRoleController } from './user-role.controller.js';
import { RoleService } from './role.service.js';

describe('UserRoleController', () => {
  let controller: UserRoleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserRoleController],
      providers: [{ provide: RoleService, useValue: {} }],
    }).compile();

    controller = module.get<UserRoleController>(UserRoleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});