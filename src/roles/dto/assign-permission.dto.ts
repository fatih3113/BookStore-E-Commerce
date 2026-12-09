import { IsNotEmpty, IsUUID } from 'class-validator';

export class AssignPermissionDto {
  @IsUUID('all', { message: 'permission harus berupa UUID yang valid' })
  @IsNotEmpty({ message: 'permission tidak boleh kosong' })
  permission: string;
}
