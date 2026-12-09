import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { AuthorService } from './author.service.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';

@Controller('authors')
export class AuthorsController {
    constructor(private readonly authorsService: AuthorService) {}

    @Get()
    async getAuthors() {
        return await this.authorsService.findAll();
    }

    @Post()
    async createAuthor(@Body() createAuthorDto: CreateAuthorDto) {
        return await this.authorsService.create(createAuthorDto);
    }

    @Get(':id')
    async getAuthorById(@Param('id') id: string) {
        return await this.authorsService.findOne(id);
    }

    @Put(':id')
    async updateAuthor(@Param('id') id: string, @Body() updateAuthorDto: CreateAuthorDto) {
        return await this.authorsService.update(id, updateAuthorDto);
    }

    @Patch(':id')
    async partiallyUpdateAuthor(@Param('id') id: string) {
        return `Data pengarang berhasil diperbarui sebagian berdasarkan ID: ${id}`;
    }

    @Delete(':id')
    async deleteAuthor(@Param('id') id: string) {
        return await this.authorsService.remove(id);
    }
}