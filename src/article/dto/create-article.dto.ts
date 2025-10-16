import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsBoolean, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { EtatArticle } from '../../../generated/prisma';

export class CreateArticleDto {
  @ApiProperty({
    description: 'Titre de l\'article',
    example: 'Smartphone Samsung Galaxy S21',
  })
  @IsString()
  titre: string;

  @ApiPropertyOptional({
    description: 'Description courte de l\'article',
    example: 'Smartphone haut de gamme avec écran 6.2 pouces',
  })
  @IsOptional()
  @IsString()
  descriptionCourte?: string;

  @ApiPropertyOptional({
    description: 'Description détaillée de l\'article',
    example: 'Le Samsung Galaxy S21 est un smartphone premium avec un écran AMOLED de 6.2 pouces...',
  })
  @IsOptional()
  @IsString()
  descriptionDetaillee?: string;

  @ApiProperty({
    description: 'Prix unitaire de l\'article',
    example: 299.99,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  prixUnitaire: number;

  @ApiPropertyOptional({
    description: 'Devise de l\'article',
    example: 'XOF',
    default: 'XOF',
  })
  @IsOptional()
  @IsString()
  devise?: string;

  @ApiPropertyOptional({
    description: 'URL de l\'image principale',
    example: 'https://example.com/image.jpg',
  })
  @IsOptional()
  @IsString()
  imagePrincipale?: string;

  @ApiPropertyOptional({
    description: 'Fiche technique de l\'article',
    example: 'Écran: 6.2 pouces, RAM: 8GB, Stockage: 128GB...',
  })
  @IsOptional()
  @IsString()
  ficheTechnique?: string;

  @ApiPropertyOptional({
    description: 'État de l\'article',
    enum: EtatArticle,
    default: EtatArticle.DISPONIBLE,
  })
  @IsOptional()
  @IsEnum(EtatArticle)
  etatArticle?: EtatArticle;

  @ApiPropertyOptional({
    description: 'Statut d\'affichage de l\'article',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  statutAffichage?: boolean;

  @ApiPropertyOptional({
    description: 'ID de la catégorie',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  categorieId?: number;
}

