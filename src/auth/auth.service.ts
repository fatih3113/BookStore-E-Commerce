import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { scryptSync, timingSafeEqual } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import type { JwtPayload } from './jwt.strategy.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 menit
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 hari

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    // FIX TS2353: 'foto' sekarang ada di CreateUserDto
    const createUserDto: CreateUserDto = {
      nama: registerDto.nama,
      email: registerDto.email,
      phone: registerDto.phone,
      password: registerDto.password,
      alamat: registerDto.alamat,
      foto: registerDto.foto,
    };

    const user = await this.usersService.create(createUserDto);
    const tokens = await this.issueTokens(user.id);

    return { user, ...tokens };
  }

  async login(loginDto: LoginDto): Promise<AuthTokens> {
    const user = await this.usersService.findByEmail(loginDto.email);

    // Pesan sengaja disamakan agar tidak membocorkan email mana yang terdaftar
    if (!user || !this.verifyPassword(loginDto.password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Akun tidak aktif');
    }

    return this.issueTokens(user.id);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token tidak valid');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Refresh token tidak valid');
    }

    const user = await this.usersService.findById(payload.sub);

    // FIX TS18047: findById() bisa mengembalikan null
    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Akun tidak aktif');
    }

    return this.issueTokens(user.id);
  }

  private async issueTokens(userId: string): Promise<AuthTokens> {
    const accessPayload: JwtPayload = { sub: userId, type: 'access' };
    const refreshPayload: JwtPayload = { sub: userId, type: 'refresh' };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  /** Format hash sama dengan UsersService.hashPassword(): `salt:hash` (scrypt) */
  private verifyPassword(plain: string, stored: string): boolean {
    const [salt, hash] = stored.split(':');
    if (!salt || !hash) {
      return false;
    }

    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(plain, salt, expected.length);

    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}