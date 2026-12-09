import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BookAuthor } from './entities/book_authors-entity.js';
import { Book } from '../books/entities/book-entity.js';
import { Author } from '../author/entities/author-entity.js';
import { BookAuthorsService } from './book_authors.service.js';

describe('BookAuthorsService', () => {
  let service: BookAuthorsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookAuthorsService,
        { provide: getRepositoryToken(BookAuthor), useValue: {} },
        { provide: getRepositoryToken(Book), useValue: {} },
        { provide: getRepositoryToken(Author), useValue: {} },
      ],
    }).compile();

    service = module.get<BookAuthorsService>(BookAuthorsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});