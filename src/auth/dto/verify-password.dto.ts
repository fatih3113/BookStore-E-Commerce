import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class VerifyPasswordDto {
    @IsEmail({}, { message: 'Email harus valid' })
    @IsNotEmpty({ message: 'Email tidak boleh kosong' })
    readonly email: string;

    @IsString({ message: 'Password harus berupa teks' })
    @IsNotEmpty({ message: 'Password tidak boleh kosong' })
    readonly password: string;
}
