import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerAddressesController } from './customer_addresses.controller.js';
import { CustomerAddressesService } from './customer_addresses.service.js';
import { CustomerAddress } from './entities/customer-address.entity.js';
import { Users } from '../users/entities/user.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerAddress, Users])],
  controllers: [CustomerAddressesController],
  providers: [CustomerAddressesService]
})
export class CustomerAddressesModule {}