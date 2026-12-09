import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignPermissionDto {
  @IsNotEmpty({ message: 'Permission tidak boleh kosong' })
  @IsUUID('all', { message: 'Permission harus berupa UUID' })
  readonly permission: string;
}