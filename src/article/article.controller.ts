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
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin, EtatArticle } from '../../generated/prisma';

@ApiTags('articles')
@Controller('articles')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER, RoleAdmin.EDITOR)
  @ApiOperation({ summary: 'Créer un nouvel article' })
  @ApiResponse({ status: 201, description: 'Article créé avec succès' })
  create(@Body() createArticleDto: CreateArticleDto, @Req() req: any) {
    return this.articleService.create(createArticleDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les articles' })
  @ApiResponse({ status: 200, description: 'Liste des articles' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Terme de recherche' })
  @ApiQuery({ name: 'categorieId', required: false, type: Number, description: 'ID de la catégorie' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('categorieId', ParseIntPipe) categorieId?: number,
  ) {
    return this.articleService.findAll(page, limit, search, categorieId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un article par ID' })
  @ApiResponse({ status: 200, description: 'Article trouvé' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.findOne(id);
  }

  @Get(':id/stock')
  @ApiOperation({ summary: 'Récupérer les informations de stock d\'un article' })
  @ApiResponse({ status: 200, description: 'Informations de stock' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  getStockInfo(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.getStockInfo(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER, RoleAdmin.EDITOR)
  @ApiOperation({ summary: 'Mettre à jour un article' })
  @ApiResponse({ status: 200, description: 'Article mis à jour' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articleService.update(id, updateArticleDto);
  }

  @Patch(':id/status')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Changer le statut d\'affichage d\'un article' })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body('statutAffichage') statutAffichage: boolean) {
    return this.articleService.updateStatus(id, statutAffichage);
  }

  @Patch(':id/etat')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Changer l\'état d\'un article' })
  @ApiResponse({ status: 200, description: 'État mis à jour' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  updateEtat(@Param('id', ParseIntPipe) id: number, @Body('etatArticle') etatArticle: EtatArticle) {
    return this.articleService.updateEtat(id, etatArticle);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Supprimer un article' })
  @ApiResponse({ status: 200, description: 'Article supprimé' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  @ApiResponse({ status: 409, description: 'Article lié à des commandes' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.remove(id);
  }
}

