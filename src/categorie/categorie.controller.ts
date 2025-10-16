import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CategorieService } from './categorie.service';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin } from '../../generated/prisma';

@ApiTags('categories')
@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CategorieController {
  constructor(private readonly categorieService: CategorieService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER, RoleAdmin.EDITOR)
  @ApiOperation({ summary: 'Créer une nouvelle catégorie' })
  @ApiResponse({ status: 201, description: 'Catégorie créée avec succès' })
  @ApiResponse({ status: 404, description: 'Catégorie parent non trouvée' })
  @ApiResponse({ status: 409, description: 'Slug déjà utilisé' })
  create(@Body() createCategorieDto: CreateCategorieDto, @Req() req: any) {
    return this.categorieService.create(createCategorieDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer toutes les catégories' })
  @ApiResponse({ status: 200, description: 'Liste des catégories' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Terme de recherche' })
  @ApiQuery({ name: 'parentId', required: false, type: Number, description: 'ID de la catégorie parent (0 pour les catégories racines)' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('parentId', ParseIntPipe) parentId?: number,
  ) {
    return this.categorieService.findAll(page, limit, search, parentId);
  }

  @Get('hierarchy')
  @ApiOperation({ summary: 'Récupérer la hiérarchie des catégories' })
  @ApiResponse({ status: 200, description: 'Hiérarchie des catégories' })
  getHierarchy() {
    return this.categorieService.getHierarchy();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Récupérer une catégorie par son slug' })
  @ApiResponse({ status: 200, description: 'Catégorie trouvée' })
  @ApiResponse({ status: 404, description: 'Catégorie non trouvée' })
  findBySlug(@Param('slug') slug: string) {
    return this.categorieService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une catégorie par ID' })
  @ApiResponse({ status: 200, description: 'Catégorie trouvée' })
  @ApiResponse({ status: 404, description: 'Catégorie non trouvée' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categorieService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER, RoleAdmin.EDITOR)
  @ApiOperation({ summary: 'Mettre à jour une catégorie' })
  @ApiResponse({ status: 200, description: 'Catégorie mise à jour' })
  @ApiResponse({ status: 404, description: 'Catégorie non trouvée' })
  @ApiResponse({ status: 409, description: 'Slug déjà utilisé ou référence circulaire' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCategorieDto: UpdateCategorieDto) {
    return this.categorieService.update(id, updateCategorieDto);
  }

  @Patch(':id/status')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Changer le statut d\'affichage d\'une catégorie' })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  @ApiResponse({ status: 404, description: 'Catégorie non trouvée' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body('statutAffichage') statutAffichage: boolean) {
    return this.categorieService.updateStatus(id, statutAffichage);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Supprimer une catégorie' })
  @ApiResponse({ status: 200, description: 'Catégorie supprimée' })
  @ApiResponse({ status: 404, description: 'Catégorie non trouvée' })
  @ApiResponse({ status: 409, description: 'Catégorie liée à des articles ou sous-catégories' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categorieService.remove(id);
  }
}

