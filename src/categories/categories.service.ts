import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/categories-entity.js';
import { CreateCategoryDto } from './dto/create-categories.dto.js';


@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  // 1. Menampilkan semua kategori
  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find();
  }

  // 2. Menampilkan satu kategori berdasarkan ID
  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Kategori dengan ID ${id} tidak ditemukan`);
    }

    return category;
  }

  // 3. Menambahkan kategori baru
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const newCategory = this.categoryRepository.create(createCategoryDto);
    return await this.categoryRepository.save(newCategory);
  }

  // 4. Memperbarui data kategori berdasarkan ID
  async update(id: string, updateCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    // Merge data lama dengan data baru yang dikirimkan melalui DTO
    Object.assign(category, updateCategoryDto);

    return await this.categoryRepository.save(category);
  }

  // 5. Menghapus kategori berdasarkan ID
  async remove(id: string): Promise<{ message: string }> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);

    return { message: `Kategori dengan ID ${id} berhasil dihapus` };
  }
}