import { PartialType } from '@nestjs/swagger';
import { CreateAdminDto } from './create-admin.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { StatutAdmin } from '../../../generated/prisma';

export class UpdateAdminDto extends PartialType(CreateAdminDto) {
  @ApiPropertyOptional({
    description: 'Statut de l\'administrateur',
    enum: StatutAdmin,
  })
  @IsOptional()
  @IsEnum(StatutAdmin)
  statut?: StatutAdmin;
}

