import { Test, TestingModule } from '@nestjs/testing';
import { BookAuthorsController } from './book_authors.controller.js';
import { BookAuthorsService } from './book_authors.service.js';

describe('BookAuthorsController', () => {
  let controller: BookAuthorsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookAuthorsController],
      providers: [{ provide: BookAuthorsService, useValue: {} }],
    }).compile();

    controller = module.get<BookAuthorsController>(BookAuthorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});