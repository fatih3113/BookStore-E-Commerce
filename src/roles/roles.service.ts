import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({ order: { nama: 'ASC' } });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`Role dengan id ${id} tidak ditemukan`);
    }

    return role;
  }

  async create(dto: CreateRoleDto): Promise<Role> {
    await this.assertNameAvailable(dto.nama);

    const role = this.roleRepository.create(dto);
    return this.roleRepository.save(role);
  }

  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (dto.nama && dto.nama !== role.nama) {
      await this.assertNameAvailable(dto.nama);
    }

    Object.assign(role, dto);
    return this.roleRepository.save(role);
  }

  async remove(id: string): Promise<{ message: string }> {
    const role = await this.findOne(id);
    await this.roleRepository.softRemove(role);

    return { message: `Role "${role.nama}" berhasil dihapus` };
  }

  private async assertNameAvailable(nama: string): Promise<void> {
    const existing = await this.roleRepository.findOne({
      where: { nama },
      withDeleted: true,
    });

    if (existing) {
      throw new ConflictException(`Role "${nama}" sudah ada`);
    }
  }
}
