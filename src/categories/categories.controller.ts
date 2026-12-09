import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-categories.dto.js';

@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Get()
    async getCategories() {
        return await this.categoriesService.findAll();
    }

    @Post()
    async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
        return await this.categoriesService.create(createCategoryDto);
    }

    @Get(':id')
    async getCategoryById(@Param('id') id: string) {
        return await this.categoriesService.findOne(id);
    }

    @Put(':id')
    async updateCategory(@Param('id') id: string, @Body() updateCategoryDto: CreateCategoryDto) {
        return await this.categoriesService.update(id, updateCategoryDto);
    }

    @Patch(':id')
    async partiallyUpdateCategory(@Param('id') id: string) {
        return `Data kategori berhasil diperbarui sebagian berdasarkan ID: ${id}`;
    }

    @Delete(':id')
    async deleteCategory(@Param('id') id: string) {
        return await this.categoriesService.remove(id);
    }
}