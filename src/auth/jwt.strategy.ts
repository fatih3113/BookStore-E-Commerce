import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service.js';

/** Isi payload JWT (access token & refresh token) */
export interface JwtPayload {
  sub: string;
  type: 'access' | 'refresh';
}

/** Objek yang dipasang ke `request.user` setelah token valid */
export interface AuthenticatedUser {
  id: string;
  nama: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    // Refresh token tidak boleh dipakai untuk mengakses endpoint biasa
    if (payload.type !== 'access') {
      throw new UnauthorizedException('Token tidak valid');
    }

    const user = await this.usersService.findById(payload.sub);

    // FIX TS18047: findById() bisa mengembalikan null
    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Akun tidak aktif');
    }

    return {
      id: user.id,
      nama: user.nama,
      email: user.email,
    };
  }
}