import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, IsBoolean, Min } from 'class-validator';

export class CreateCategorieDto {
  @ApiProperty({
    description: 'Nom de la catégorie',
    example: 'Électronique',
  })
  @IsString()
  nom: string;

  @ApiPropertyOptional({
    description: 'Description de la catégorie',
    example: 'Catégorie pour tous les produits électroniques',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'URL de l\'image de la catégorie',
    example: 'https://example.com/categorie-image.jpg',
  })
  @IsOptional()
  @IsString()
  imageCategorie?: string;

  @ApiPropertyOptional({
    description: 'Slug de la catégorie (généré automatiquement si non fourni)',
    example: 'electronique',
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({
    description: 'ID de la catégorie parent (pour créer une sous-catégorie)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  categorieParentId?: number;

  @ApiPropertyOptional({
    description: 'Ordre d\'affichage de la catégorie',
    example: 1,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  ordreAffichage?: number;

  @ApiPropertyOptional({
    description: 'Statut d\'affichage de la catégorie',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  statutAffichage?: boolean;
}

