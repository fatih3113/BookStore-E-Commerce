import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scryptSync } from 'node:crypto';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<SafeUser[]> {
    const users = await this.userRepository.find({ order: { nama: 'ASC' } });
    return users.map((user) => this.sanitize(user));
  }

  async findOne(id: string): Promise<SafeUser> {
    const user = await this.findEntity(id);
    return this.sanitize(user);
  }

  /**
   * BARU - dipakai AuthService.login().
   * Mengembalikan entity LENGKAP (termasuk hash password) atau null jika tidak ada.
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  /**
   * BARU - dipakai AuthService.refresh() dan JwtStrategy.validate().
   * Mengembalikan null jika user tidak ditemukan / sudah di-soft-delete.
   * Pemanggil WAJIB mengecek null (inilah sumber error TS18047 sebelumnya).
   */
  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  /**
   * BARU - dipakai PermissionsGuard & CaslAbilityFactory.
   * Memuat user beserta role -> role_permissions -> permission.
   */
  async findUserPermissions(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: {
        roles: {
          role: {
            permissions: {
              permission: true,
            },
          },
        },
      },
    });
  }

  async create(dto: CreateUserDto): Promise<SafeUser> {
    await this.assertEmailAvailable(dto.email);

    const user = this.userRepository.create({
      ...dto,
      foto: dto.foto ?? null,
      password: this.hashPassword(dto.password),
    });
    const saved = await this.userRepository.save(user);
    return this.sanitize(saved);
  }

  async update(id: string, dto: UpdateUserDto): Promise<SafeUser> {
    const user = await this.findEntity(id);

    if (dto.email && dto.email !== user.email) {
      await this.assertEmailAvailable(dto.email);
    }

    Object.assign(user, {
      ...dto,
      ...(dto.password ? { password: this.hashPassword(dto.password) } : {}),
    });

    const saved = await this.userRepository.save(user);
    return this.sanitize(saved);
  }

  async remove(id: string): Promise<{ message: string }> {
    const user = await this.findEntity(id);
    await this.userRepository.softRemove(user);

    return { message: `User "${user.nama}" berhasil dihapus` };
  }

  private async findEntity(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User dengan id ${id} tidak ditemukan`);
    }
    return user;
  }

  private async assertEmailAvailable(email: string): Promise<void> {
    const existing = await this.userRepository.findOne({
      where: { email },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(`Email "${email}" sudah terdaftar`);
    }
  }

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  }

  private sanitize(user: User): SafeUser {
    const { password: _, ...safeUser } = user;
    return safeUser;
  }
}