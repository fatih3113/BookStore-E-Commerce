import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { Role } from './entities/role.entity.js';
import { RolePermissionsModule } from '../role_permissions/role_permissions.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Role]), RolePermissionsModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
