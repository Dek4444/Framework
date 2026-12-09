import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerAddress } from './entities/customer-address.entity.js';
import { Users } from '../users/entities/user.entity.js';
import { CustomerAddressesService } from './customer_addresses.service.js';

describe('CustomerAddressesService', () => {
  let service: CustomerAddressesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerAddressesService,
        { provide: getRepositoryToken(CustomerAddress), useValue: {} },
        { provide: getRepositoryToken(Users), useValue: {} },
      ],
    }).compile();

    service = module.get<CustomerAddressesService>(CustomerAddressesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});