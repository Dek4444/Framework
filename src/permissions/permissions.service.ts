import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permissions } from './entities/permissions.entity.js';
import { CreatePermissionsDto } from './dto/create_permissions.dto.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permissions)
    private readonly permissionRepository: Repository<Permissions>,
  ) {}

  // 1. Menampilkan semua permission
  async findAll(): Promise<Permissions[]> {
    return this.permissionRepository.find({ order: { name: 'ASC' } });
  }

  // 2. Menampilkan satu permission berdasarkan ID
  async findOne(id: string): Promise<Permissions> {
    const permission = await this.permissionRepository.findOne({ where: { id } });

    if (!permission) {
      throw new NotFoundException(`Permission dengan ID ${id} tidak ditemukan`);
    }

    return permission;
  }

  // 3. Menambahkan permission baru
  async create(dto: CreatePermissionsDto): Promise<Permissions> {
    await this.ensureNameAvailable(dto.name);

    const newPermission = this.permissionRepository.create(dto);
    return await this.permissionRepository.save(newPermission);
  }

  // 4. Memperbarui permission berdasarkan ID
  async update(id: string, dto: CreatePermissionsDto): Promise<Permissions> {
    const permission = await this.findOne(id);

    if (dto.name !== permission.name) {
      await this.ensureNameAvailable(dto.name);
    }

    permission.name = dto.name;
    permission.description = dto.description ?? null;
    return await this.permissionRepository.save(permission);
  }

  // 5. Menghapus permission (baris di role_permission ikut terhapus)
  async remove(id: string): Promise<{ message: string }> {
    const permission = await this.findOne(id);
    await this.permissionRepository.remove(permission);

    return { message: `Permission dengan ID ${id} berhasil dihapus` };
  }

  private async ensureNameAvailable(name: string): Promise<void> {
    const existing = await this.permissionRepository.findOneBy({ name });
    if (existing) {
      throw new ConflictException(`Permission "${name}" sudah ada`);
    }
  }
}