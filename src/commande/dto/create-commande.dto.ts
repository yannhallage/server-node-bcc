import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsNumber, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ModePaiement } from '../../../generated/prisma';

export class LigneCommandeDto {
  @ApiProperty({
    description: 'ID de l\'article',
    example: 1,
  })
  @IsInt()
  articleId: number;

  @ApiProperty({
    description: 'Quantité commandée',
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantite: number;

  @ApiProperty({
    description: 'Prix unitaire au moment de la commande',
    example: 299.99,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  prixUnitaire: number;
}

export class CreateCommandeDto {
  @ApiProperty({
    description: 'ID du client temporaire',
    example: 1,
  })
  @IsInt()
  clientId: number;

  @ApiPropertyOptional({
    description: 'Mode de paiement',
    enum: ModePaiement,
    default: ModePaiement.NON_DEFINI,
  })
  @IsOptional()
  @IsEnum(ModePaiement)
  modePaiement?: ModePaiement;

  @ApiPropertyOptional({
    description: 'Frais de livraison',
    example: 5.00,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  fraisLivraison?: number;

  @ApiPropertyOptional({
    description: 'Commentaire de l\'administrateur',
    example: 'Commande urgente',
  })
  @IsOptional()
  @IsString()
  commentaireAdmin?: string;

  @ApiPropertyOptional({
    description: 'Lien WhatsApp pour le suivi',
    example: 'https://wa.me/221771234567',
  })
  @IsOptional()
  @IsString()
  lienWhatsapp?: string;

  @ApiProperty({
    description: 'Lignes de commande',
    type: [LigneCommandeDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneCommandeDto)
  lignesCommande: LigneCommandeDto[];
}

