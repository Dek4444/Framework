import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignRoleDto {
  @IsNotEmpty({ message: 'Role tidak boleh kosong' })
  @IsUUID('all', { message: 'Role harus berupa UUID' })
  readonly role: string;
}