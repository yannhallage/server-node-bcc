import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, Min } from 'class-validator';
import { TypeMouvement } from '../../../generated/prisma';

export class CreateStockDto {
  @ApiProperty({
    description: 'ID de l\'article',
    example: 1,
  })
  @IsInt()
  articleId: number;

  @ApiProperty({
    description: 'Type de mouvement de stock',
    enum: TypeMouvement,
    example: TypeMouvement.ENTREE,
  })
  @IsEnum(TypeMouvement)
  typeMouvement: TypeMouvement;

  @ApiProperty({
    description: 'Quantité du mouvement',
    example: 10,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantiteMouvement: number;

  @ApiPropertyOptional({
    description: 'Motif du mouvement',
    example: 'Réception de commande fournisseur',
  })
  @IsOptional()
  @IsString()
  motifMouvement?: string;

  @ApiPropertyOptional({
    description: 'Quantité minimale de stock',
    example: 5,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  quantiteMinimale?: number;
}

