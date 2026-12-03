import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async assignPermission(roleId: string, permissionId: string) {
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role dengan id ${roleId} tidak ditemukan`);
    }

    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });
    if (!permission) {
      throw new NotFoundException(
        `Permission dengan id ${permissionId} tidak ditemukan`,
      );
    }

    const existing = await this.rolePermissionRepository.findOne({
      where: { roleId, permissionId },
    });
    if (existing) {
      throw new ConflictException(
        `Permission "${permission.nama}" sudah ditetapkan pada role "${role.nama}"`,
      );
    }

    const record = this.rolePermissionRepository.create({
      roleId,
      permissionId,
    });
    await this.rolePermissionRepository.save(record);

    return {
      message: `Permission "${permission.nama}" berhasil ditetapkan ke role "${role.nama}"`,
      roleId,
      permissionId,
    };
  }

  async findPermissionsByRole(roleId: string): Promise<Permission[]> {
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role dengan id ${roleId} tidak ditemukan`);
    }

    const links = await this.rolePermissionRepository.find({
      where: { roleId },
    });
    if (links.length === 0) return [];

    return this.permissionRepository.findBy({
      id: In(links.map((item) => item.permissionId)),
    });
  }

  async removePermission(
    roleId: string,
    permissionId: string,
  ): Promise<{ message: string }> {
    const existing = await this.rolePermissionRepository.findOne({
      where: { roleId, permissionId },
    });
    if (!existing) {
      throw new NotFoundException(
        'Relasi role dan permission tidak ditemukan',
      );
    }

    await this.rolePermissionRepository.delete({ roleId, permissionId });
    return { message: 'Permission berhasil dicabut dari role' };
  }
}
