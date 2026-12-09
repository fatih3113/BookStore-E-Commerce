import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignRoleDto {
  @IsUUID('all', { message: 'role harus berupa UUID yang valid' })
  @IsNotEmpty({ message: 'role tidak boleh kosong' })
  role: string;
}
