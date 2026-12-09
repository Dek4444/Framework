import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from './entities/role.entity.js';
import { Permissions } from '../permissions/entities/permissions.entity.js';
import { RolePermission } from '../permissions/entities/role_permissions.entity.js';
import { Users } from '../users/entities/user.entity.js';
import { UserRole } from '../users/entities/user_role.entity.js';
import { RoleService } from './role.service.js';

describe('RoleService', () => {
  let service: RoleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: getRepositoryToken(Role), useValue: {} },
        { provide: getRepositoryToken(Permissions), useValue: {} },
        { provide: getRepositoryToken(RolePermission), useValue: {} },
        { provide: getRepositoryToken(Users), useValue: {} },
        { provide: getRepositoryToken(UserRole), useValue: {} },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});