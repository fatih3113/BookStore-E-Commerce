import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { RolePermission } from '../../permissions/entities/role-permission.entity.js';
import { UserRole } from './user-role.entity.js';

@Entity({ name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  nama: string;

  @Column({ type: 'varchar', length: 65, nullable: true })
  description: string | null;

  // BARU: daftar role_permissions milik role ini (dibaca guard: role.permissions[].permission)
  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
  permissions: Relation<RolePermission[]>;

  // BARU: sisi balik dari UserRole.role
  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: Relation<UserRole[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}