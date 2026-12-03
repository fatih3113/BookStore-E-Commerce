import { PartialType } from '@nestjs/mapped-types';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama role tidak boleh kosong' })
  @MaxLength(100)
  nama: string;

  @IsOptional()
  @IsString()
  @MaxLength(65)
  description?: string | null;
}

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}

export class AssignPermissionDto {
  @IsUUID('all', { message: 'permission harus berupa UUID yang valid' })
  @IsNotEmpty({ message: 'permission tidak boleh kosong' })
  permission: string;
}
