import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserRole } from '../roles/entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Injectable()
export class UserRolesService {
  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async assignRole(userId: string, roleId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User dengan id ${userId} tidak ditemukan`);
    }

    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role dengan id ${roleId} tidak ditemukan`);
    }

    const existing = await this.userRoleRepository.findOne({
      where: { userId, roleId },
    });
    if (existing) {
      throw new ConflictException(
        `Role "${role.nama}" sudah ditetapkan pada user "${user.nama}"`,
      );
    }

    const record = this.userRoleRepository.create({ userId, roleId });
    await this.userRoleRepository.save(record);

    return {
      message: `Role "${role.nama}" berhasil ditetapkan ke user "${user.nama}"`,
      userId,
      roleId,
    };
  }

  async findRolesByUser(userId: string): Promise<Role[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User dengan id ${userId} tidak ditemukan`);
    }

    const links = await this.userRoleRepository.find({ where: { userId } });
    if (links.length === 0) return [];

    return this.roleRepository.findBy({
      id: In(links.map((item) => item.roleId)),
    });
  }

  async removeRole(
    userId: string,
    roleId: string,
  ): Promise<{ message: string }> {
    const existing = await this.userRoleRepository.findOne({
      where: { userId, roleId },
    });
    if (!existing) {
      throw new NotFoundException('Relasi user dan role tidak ditemukan');
    }

    await this.userRoleRepository.delete({ userId, roleId });
    return { message: 'Role berhasil dicabut dari user' };
  }
}
