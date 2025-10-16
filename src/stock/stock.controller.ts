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
import { StockService } from './stock.service';
import { CreateStockDto } from './dto/create-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin, TypeMouvement } from '../../generated/prisma';

@ApiTags('stock')
@Controller('stock')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Créer un mouvement de stock' })
  @ApiResponse({ status: 201, description: 'Mouvement de stock créé avec succès' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  @ApiResponse({ status: 400, description: 'Stock insuffisant' })
  create(@Body() createStockDto: CreateStockDto, @Req() req: any) {
    return this.stockService.create(createStockDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les mouvements de stock' })
  @ApiResponse({ status: 200, description: 'Liste des mouvements de stock' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'articleId', required: false, type: Number, description: 'ID de l\'article' })
  @ApiQuery({ name: 'typeMouvement', required: false, enum: TypeMouvement, description: 'Type de mouvement' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('articleId', ParseIntPipe) articleId?: number,
    @Query('typeMouvement') typeMouvement?: TypeMouvement,
  ) {
    return this.stockService.findAll(page, limit, articleId, typeMouvement);
  }

  @Get('alertes')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Récupérer les alertes de stock' })
  @ApiResponse({ status: 200, description: 'Liste des alertes de stock' })
  getStockAlertes() {
    return this.stockService.getStockAlertes();
  }

  @Get('article/:articleId')
  @ApiOperation({ summary: 'Récupérer le stock d\'un article' })
  @ApiResponse({ status: 200, description: 'Stock de l\'article' })
  @ApiResponse({ status: 404, description: 'Article non trouvé' })
  getStockByArticle(@Param('articleId', ParseIntPipe) articleId: number) {
    return this.stockService.getStockByArticle(articleId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un mouvement de stock par ID' })
  @ApiResponse({ status: 200, description: 'Mouvement de stock trouvé' })
  @ApiResponse({ status: 404, description: 'Mouvement de stock non trouvé' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Mettre à jour un mouvement de stock' })
  @ApiResponse({ status: 200, description: 'Mouvement de stock mis à jour' })
  @ApiResponse({ status: 404, description: 'Mouvement de stock non trouvé' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateStockDto: UpdateStockDto) {
    return this.stockService.update(id, updateStockDto);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Supprimer un mouvement de stock' })
  @ApiResponse({ status: 200, description: 'Mouvement de stock supprimé' })
  @ApiResponse({ status: 404, description: 'Mouvement de stock non trouvé' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.remove(id);
  }
}

