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
import { CommandeService } from './commande.service';
import { CreateCommandeDto } from './dto/create-commande.dto';
import { UpdateCommandeDto } from './dto/update-commande.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin, StatutCommande } from '../../generated/prisma';

@ApiTags('commandes')
@Controller('commandes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CommandeController {
  constructor(private readonly commandeService: CommandeService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER, RoleAdmin.EDITOR)
  @ApiOperation({ summary: 'Créer une nouvelle commande' })
  @ApiResponse({ status: 201, description: 'Commande créée avec succès' })
  @ApiResponse({ status: 404, description: 'Client ou article non trouvé' })
  @ApiResponse({ status: 400, description: 'Article non disponible' })
  create(@Body() createCommandeDto: CreateCommandeDto, @Req() req: any) {
    return this.commandeService.create(createCommandeDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer toutes les commandes' })
  @ApiResponse({ status: 200, description: 'Liste des commandes' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Terme de recherche' })
  @ApiQuery({ name: 'statut', required: false, enum: StatutCommande, description: 'Statut de la commande' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('statut') statut?: StatutCommande,
  ) {
    return this.commandeService.findAll(page, limit, search, statut);
  }

  @Get('stats')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Récupérer les statistiques des commandes' })
  @ApiResponse({ status: 200, description: 'Statistiques des commandes' })
  getStats() {
    return this.commandeService.getStats();
  }

  @Get('code/:codeCommande')
  @ApiOperation({ summary: 'Récupérer une commande par son code' })
  @ApiResponse({ status: 200, description: 'Commande trouvée' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  findByCode(@Param('codeCommande') codeCommande: string) {
    return this.commandeService.findByCode(codeCommande);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une commande par ID' })
  @ApiResponse({ status: 200, description: 'Commande trouvée' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.commandeService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Mettre à jour une commande' })
  @ApiResponse({ status: 200, description: 'Commande mise à jour' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCommandeDto: UpdateCommandeDto) {
    return this.commandeService.update(id, updateCommandeDto);
  }

  @Patch(':id/status')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Changer le statut d\'une commande' })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('statutCommande') statutCommande: StatutCommande,
    @Req() req: any,
  ) {
    return this.commandeService.updateStatus(id, statutCommande, req.user.sub);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Supprimer une commande' })
  @ApiResponse({ status: 200, description: 'Commande supprimée' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  @ApiResponse({ status: 400, description: 'Impossible de supprimer une commande validée' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.commandeService.remove(id);
  }
}

