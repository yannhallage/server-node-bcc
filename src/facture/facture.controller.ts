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
import { FactureService } from './facture.service';
import { CreateFactureDto } from './dto/create-facture.dto';
import { UpdateFactureDto } from './dto/update-facture.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin, StatutFacture } from '../../generated/prisma';

@ApiTags('factures')
@Controller('factures')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class FactureController {
  constructor(private readonly factureService: FactureService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Créer une nouvelle facture' })
  @ApiResponse({ status: 201, description: 'Facture créée avec succès' })
  @ApiResponse({ status: 404, description: 'Commande non trouvée' })
  @ApiResponse({ status: 400, description: 'Commande déjà facturée ou non validée' })
  create(@Body() createFactureDto: CreateFactureDto, @Req() req: any) {
    return this.factureService.create(createFactureDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer toutes les factures' })
  @ApiResponse({ status: 200, description: 'Liste des factures' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Terme de recherche' })
  @ApiQuery({ name: 'statut', required: false, enum: StatutFacture, description: 'Statut de la facture' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('statut') statut?: StatutFacture,
  ) {
    return this.factureService.findAll(page, limit, search, statut);
  }

  @Get('stats')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Récupérer les statistiques des factures' })
  @ApiResponse({ status: 200, description: 'Statistiques des factures' })
  getStats() {
    return this.factureService.getStats();
  }

  @Get('code/:codeFacture')
  @ApiOperation({ summary: 'Récupérer une facture par son code' })
  @ApiResponse({ status: 200, description: 'Facture trouvée' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée' })
  findByCode(@Param('codeFacture') codeFacture: string) {
    return this.factureService.findByCode(codeFacture);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une facture par ID' })
  @ApiResponse({ status: 200, description: 'Facture trouvée' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.factureService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Mettre à jour une facture' })
  @ApiResponse({ status: 200, description: 'Facture mise à jour' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateFactureDto: UpdateFactureDto) {
    return this.factureService.update(id, updateFactureDto);
  }

  @Patch(':id/status')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Changer le statut d\'une facture' })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body('statutFacture') statutFacture: StatutFacture) {
    return this.factureService.updateStatus(id, statutFacture);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Supprimer une facture' })
  @ApiResponse({ status: 200, description: 'Facture supprimée' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée' })
  @ApiResponse({ status: 400, description: 'Impossible de supprimer une facture payée' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.factureService.remove(id);
  }
}

