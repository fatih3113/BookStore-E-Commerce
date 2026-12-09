import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async findAll(): Promise<Permission[]> {
    return this.permissionRepository.find({ order: { nama: 'ASC' } });
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Permission dengan id ${id} tidak ditemukan`);
    }

    return permission;
  }

  async create(dto: CreatePermissionDto): Promise<Permission> {
    await this.assertNameAvailable(dto.name);

    const permission = this.permissionRepository.create({
      nama: dto.name,
      description: dto.description ?? null,
    });
    return this.permissionRepository.save(permission);
  }

  async update(id: string, dto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);

    if (dto.name && dto.name !== permission.nama) {
      await this.assertNameAvailable(dto.name);
      permission.nama = dto.name;
    }

    if (dto.description !== undefined) {
      permission.description = dto.description;
    }

    return this.permissionRepository.save(permission);
  }

  async remove(id: string): Promise<{ message: string }> {
    const permission = await this.findOne(id);
    await this.permissionRepository.softRemove(permission);

    return { message: `Permission "${permission.nama}" berhasil dihapus` };
  }

  private async assertNameAvailable(nama: string): Promise<void> {
    const existing = await this.permissionRepository.findOne({
      where: { nama },
      withDeleted: true,
    });

    if (existing) {
      throw new ConflictException(`Permission "${nama}" sudah ada`);
    }
  }
}
