import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ModePaiement } from '../../../generated/prisma';

export class CreateFactureDto {
  @ApiProperty({
    description: 'ID de la commande à facturer',
    example: 1,
  })
  @IsInt()
  commandeId: number;

  @ApiProperty({
    description: 'Mode de paiement',
    enum: ModePaiement,
    example: ModePaiement.ESPECES,
  })
  @IsEnum(ModePaiement)
  modePaiement: ModePaiement;

  @ApiPropertyOptional({
    description: 'Taux de TVA en pourcentage',
    example: 18,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  tauxTVA?: number;

  @ApiPropertyOptional({
    description: 'Commentaire sur la facture',
    example: 'Paiement en espèces à la livraison',
  })
  @IsOptional()
  @IsString()
  commentaireFacture?: string;
}

