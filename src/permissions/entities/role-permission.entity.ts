import {
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity.js';
import { Permission } from './permission.entity.js';

@Entity({ name: 'role_permissions' })
export class RolePermission {
  @PrimaryColumn({ type: 'uuid', name: 'role_id' })
  roleId: string;

  @PrimaryColumn({ type: 'uuid', name: 'permission_id' })
  permissionId: string;

  @ManyToOne(() => Role, (role) => role.permissions, {
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'role_id' })
  role: Relation<Role>;

  @ManyToOne(() => Permission, {
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'permission_id' })
  permission: Relation<Permission>;
}