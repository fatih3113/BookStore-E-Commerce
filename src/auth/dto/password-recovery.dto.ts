import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class PasswordRecoveryDto {
    @IsEmail({}, { message: 'Email harus valid' })
    @IsNotEmpty({ message: 'Email tidak boleh kosong' })
    readonly email: string;

    @IsString({ message: 'Reset token harus berupa teks' })
    @IsNotEmpty({ message: 'Reset token tidak boleh kosong' })
    readonly resetToken: string;

    @IsString({ message: 'Password baru harus berupa teks' })
    @IsNotEmpty({ message: 'Password baru tidak boleh kosong' })
    @MinLength(6, { message: 'Password baru minimal 6 karakter' })
    readonly newPassword: string;

    @IsString({ message: 'Konfirmasi password harus berupa teks' })
    @IsNotEmpty({ message: 'Konfirmasi password tidak boleh kosong' })
    @MinLength(6, { message: 'Konfirmasi password minimal 6 karakter' })
    readonly confirmPassword: string;
}
