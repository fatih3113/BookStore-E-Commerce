import { IsEmail, IsNotEmpty } from 'class-validator';

export class ForgotPasswordDto {
    @IsEmail({}, { message: 'Email harus valid' })
    @IsNotEmpty({ message: 'Email tidak boleh kosong' })
    readonly email: string;
}
