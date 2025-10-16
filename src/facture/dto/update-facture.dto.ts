import { PartialType } from '@nestjs/swagger';
import { CreateFactureDto } from './create-facture.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { StatutFacture } from '../../../generated/prisma';

export class UpdateFactureDto extends PartialType(CreateFactureDto) {
  @ApiPropertyOptional({
    description: 'Statut de la facture',
    enum: StatutFacture,
  })
  @IsOptional()
  @IsEnum(StatutFacture)
  statutFacture?: StatutFacture;
}

