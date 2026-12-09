import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from './entities/author-entity.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';

@Injectable()
export class AuthorService {
    constructor(
        @InjectRepository(Author)
        private readonly authorRepository: Repository<Author>,
    ) {}

    // 1. Menampilkan semua pengarang
    async findAll(): Promise<Author[]> {
        return this.authorRepository.find();
    }

    // 2. Menampilkan satu pengarang berdasarkan ID
    async findOne(id: string): Promise<Author> {
        const author = await this.authorRepository.findOne({ where: { id } });

        if (!author) {
            throw new NotFoundException(`Pengarang dengan ID ${id} tidak ditemukan`);
        }

        return author;
    }

    // 3. Menambahkan pengarang baru (DTO: nama, entity: nama_pengarang)
    async create(createAuthorDto: CreateAuthorDto): Promise<Author> {
        const newAuthor = this.authorRepository.create({
            nama_pengarang: createAuthorDto.nama,
            alamat: createAuthorDto.alamat,
            foto: createAuthorDto.foto,
        });

        return await this.authorRepository.save(newAuthor);
    }

    // 4. Memperbarui pengarang berdasarkan ID
    async update(id: string, updateAuthorDto: CreateAuthorDto): Promise<Author> {
        const author = await this.findOne(id);

        author.nama_pengarang = updateAuthorDto.nama;
        author.alamat = updateAuthorDto.alamat;
        author.foto = updateAuthorDto.foto;

        return await this.authorRepository.save(author);
    }

    // 5. Menghapus pengarang (soft delete, karena kolom deleted_at tersedia)
    async remove(id: string): Promise<{ message: string }> {
        const author = await this.findOne(id);
        await this.authorRepository.softRemove(author);

        return { message: `Pengarang dengan ID ${id} berhasil dihapus` };
    }
}