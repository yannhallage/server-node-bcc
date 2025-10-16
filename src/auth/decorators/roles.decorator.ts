import { SetMetadata } from '@nestjs/common';
import { RoleAdmin } from '../../../generated/prisma';

export const Roles = (...roles: RoleAdmin[]) => SetMetadata('roles', roles);

