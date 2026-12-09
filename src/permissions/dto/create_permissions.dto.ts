import {IsNotEmpty, IsOptional, MaxLength} from 'class-validator';

export class CreatePermissionsDto {
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  @MaxLength(65, { message: 'Nama maksimal 65 karakter' })
  readonly name: string;

  @IsOptional()
  @MaxLength(255, { message: 'Deskripsi maksimal 255 karakter' })
  readonly description?: string | null;
}
  