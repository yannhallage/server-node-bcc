import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsEnum, IsPhoneNumber } from 'class-validator';
import { RoleAdmin } from '../../../generated/prisma';

export class CreateAdminDto {
  @ApiProperty({
    description: 'Nom complet de l\'administrateur',
    example: 'John Doe',
  })
  @IsString()
  nom: string;

  @ApiProperty({
    description: 'Email de l\'administrateur',
    example: 'admin@example.com',
  })
  @IsEmail({}, { message: 'L\'email doit être valide' })
  email: string;

  @ApiProperty({
    description: 'Mot de passe',
    example: 'password123',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  motDePasse: string;

  @ApiPropertyOptional({
    description: 'Numéro de téléphone',
    example: '+221 77 123 45 67',
  })
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiPropertyOptional({
    description: 'Rôle de l\'administrateur',
    enum: RoleAdmin,
    default: RoleAdmin.MANAGER,
  })
  @IsOptional()
  @IsEnum(RoleAdmin)
  role?: RoleAdmin;

  @ApiPropertyOptional({
    description: 'URL de la photo de profil',
    example: 'https://example.com/photo.jpg',
  })
  @IsOptional()
  @IsString()
  photoProfil?: string;
}

