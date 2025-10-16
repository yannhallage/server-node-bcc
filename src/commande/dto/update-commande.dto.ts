import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsDateString, IsString, IsNumber, IsDecimal } from 'class-validator';
import { StatutCommande, ModePaiement } from '../../../generated/prisma';

export class UpdateCommandeDto {
  @ApiPropertyOptional({
    description: 'Statut de la commande',
    enum: StatutCommande,
  })
  @IsOptional()
  @IsEnum(StatutCommande)
  statutCommande?: StatutCommande;

  @ApiPropertyOptional({
    description: 'Mode de paiement',
    enum: ModePaiement,
  })
  @IsOptional()
  @IsEnum(ModePaiement)
  modePaiement?: ModePaiement;

  @ApiPropertyOptional({
    description: 'Frais de livraison',
    example: 5.00,
  })
  @IsOptional()
  @IsNumber()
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

  @ApiPropertyOptional({
    description: 'Date de validation de la commande',
    example: '2024-01-15T10:30:00Z',
  })
  @IsOptional()
  @IsDateString()
  dateValidation?: string;
}

