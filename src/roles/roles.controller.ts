import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { RolesService } from './roles.service.js';
import { RolePermissionsService } from '../role_permissions/role_permissions.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';

@Controller(['roles', 'role'])
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly rolePermissionsService: RolePermissionsService,
  ) {}

  // GET /roles
  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  // GET /roles/:id
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolesService.findOne(id);
  }

  // POST /roles
  @Post()
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  // PATCH /roles/:id
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  // DELETE /roles/:id
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolesService.remove(id);
  }

  // POST /role/:id/assign-permission
  @Post(':id/assign-permission')
  assignPermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignPermissionDto,
  ) {
    return this.rolePermissionsService.assignPermission(id, dto.permission);
  }

  // GET /role/:id/permissions
  @Get(':id/permissions')
  findPermissions(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolePermissionsService.findPermissionsByRole(id);
  }

  // DELETE /role/:id/permissions/:permissionId
  @Delete(':id/permissions/:permissionId')
  removePermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ) {
    return this.rolePermissionsService.removePermission(id, permissionId);
  }
}
