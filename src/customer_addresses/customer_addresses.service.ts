import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Users } from '../users/entities/user.entity.js';
import { CustomerAddress } from './entities/customer-address.entity.js';
import { CreateCustomerAddressDto } from './dto/customer-address.dto.js';

@Injectable()
export class CustomerAddressesService {
  constructor(
    @InjectRepository(CustomerAddress)
    private readonly addressRepository: Repository<CustomerAddress>,
    @InjectRepository(Users)
    private readonly userRepository: Repository<Users>,
  ) {}

  // pastikan pelanggan ada sebelum alamat disimpan
  private async ensureCustomerExists(customerId: string): Promise<void> {
    const customer = await this.userRepository.findOneBy({ id: customerId });
    if (!customer) {
      throw new NotFoundException(`Pelanggan dengan ID ${customerId} tidak ditemukan`);
    }
  }

  // 1. Menampilkan semua alamat
  async findAll(): Promise<CustomerAddress[]> {
    return this.addressRepository.find({ order: { createdAt: 'DESC' } });
  }

  // 2. Menampilkan satu alamat berdasarkan ID
  async findOne(id: string): Promise<CustomerAddress> {
    const address = await this.addressRepository.findOne({ where: { id } });

    if (!address) {
      throw new NotFoundException(`Alamat dengan ID ${id} tidak ditemukan`);
    }

    return address;
  }

  // 3. Menambahkan alamat baru
  async create(dto: CreateCustomerAddressDto): Promise<CustomerAddress> {
    await this.ensureCustomerExists(dto.customerId);

    const newAddress = this.addressRepository.create(dto);
    return await this.addressRepository.save(newAddress);
  }

  // 4. Memperbarui alamat berdasarkan ID
  async update(id: string, dto: CreateCustomerAddressDto): Promise<CustomerAddress> {
    const address = await this.findOne(id);
    await this.ensureCustomerExists(dto.customerId);

    Object.assign(address, dto);
    return await this.addressRepository.save(address);
  }

  // 5. Menghapus alamat berdasarkan ID
  async remove(id: string): Promise<{ message: string }> {
    const address = await this.findOne(id);
    await this.addressRepository.remove(address);

    return { message: `Alamat dengan ID ${id} berhasil dihapus` };
  }
}