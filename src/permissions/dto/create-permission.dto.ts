import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama permission tidak boleh kosong' })
  @MaxLength(100)
  nama: string;

  @IsOptional()
  @IsString()
  @MaxLength(65)
  description?: string | null;
}
