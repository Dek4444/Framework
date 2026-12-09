import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from '../author/entities/author-entity.js';
import { Book } from '../books/entities/book-entity.js';
import { BookAuthor } from './entities/book_authors-entity.js';
import { CreateBookAuthorDto } from './dto/create-book_authors.dto.js';

@Injectable()
export class BookAuthorsService {
  constructor(
    @InjectRepository(BookAuthor)
    private readonly bookAuthorRepository: Repository<BookAuthor>,
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
  ) {}

  // 1. Menampilkan semua relasi buku-penulis
  async findAll(): Promise<BookAuthor[]> {
    return this.bookAuthorRepository.find({
      relations: { book: true, author: true },
    });
  }

  // 2. Menambahkan penulis ke sebuah buku
  async create(dto: CreateBookAuthorDto): Promise<BookAuthor> {
    const book = await this.bookRepository.findOneBy({ id: dto.bookId });
    if (!book) {
      throw new NotFoundException(`Buku dengan ID ${dto.bookId} tidak ditemukan`);
    }

    const author = await this.authorRepository.findOneBy({ id: dto.authorId });
    if (!author) {
      throw new NotFoundException(`Penulis dengan ID ${dto.authorId} tidak ditemukan`);
    }

    const existing = await this.bookAuthorRepository.findOneBy({
      bookId: dto.bookId,
      authorId: dto.authorId,
    });
    if (existing) {
      throw new ConflictException('Penulis sudah terdaftar pada buku ini');
    }

    const newRelation = this.bookAuthorRepository.create(dto);
    return await this.bookAuthorRepository.save(newRelation);
  }

  // 3. Menghapus penulis dari sebuah buku
  async remove(bookId: string, authorId: string): Promise<{ message: string }> {
    const relation = await this.bookAuthorRepository.findOneBy({ bookId, authorId });
    if (!relation) {
      throw new NotFoundException('Relasi buku dan penulis tidak ditemukan');
    }

    await this.bookAuthorRepository.remove(relation);

    return { message: 'Penulis berhasil dihapus dari buku' };
  }
}