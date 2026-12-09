import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scryptSync } from 'node:crypto';
import { Repository } from 'typeorm';
import { Users } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Users)
    private readonly userRepository: Repository<Users>,
  ) {}

  // password tidak pernah ikut dikembalikan ke client
  private readonly safeColumns = {
    id: true,
    nama: true,
    email: true,
    phone: true,
    alamat: true,
    createdAt: true,
    updatedAt: true,
  } as const;

  // password disimpan dalam bentuk hash (scrypt), bukan teks asli
  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  }

  // 1. Menampilkan semua pengguna
  async findAll() {
    return this.userRepository.find({ select: this.safeColumns });
  }

  // 2. Menampilkan satu pengguna berdasarkan ID
  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      select: this.safeColumns,
    });

    if (!user) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    return user;
  }

  // 3. Menambahkan pengguna baru
  async create(createUserDto: CreateUserDto) {
    const existing = await this.userRepository.findOneBy({
      email: createUserDto.email,
    });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const newUser = this.userRepository.create({
      ...createUserDto,
      password: this.hashPassword(createUserDto.password),
    });
    const saved = await this.userRepository.save(newUser);

    return this.findOne(saved.id);
  }

  // 4. Memperbarui pengguna berdasarkan ID
  async update(id: string, updateUserDto: CreateUserDto) {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    if (updateUserDto.email !== user.email) {
      const duplicate = await this.userRepository.findOneBy({
        email: updateUserDto.email,
      });
      if (duplicate) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    Object.assign(user, updateUserDto, {
      password: this.hashPassword(updateUserDto.password),
    });
    await this.userRepository.save(user);

    return this.findOne(id);
  }

  // 5. Menghapus pengguna (soft delete, karena kolom deleted_at tersedia)
  async remove(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    await this.userRepository.softRemove(user);

    return { message: `Pengguna dengan ID ${id} berhasil dihapus` };
  }
}