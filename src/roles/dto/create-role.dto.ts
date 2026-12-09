import {
  IsNotEmpty,
  IsOptional,
  IsString,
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
