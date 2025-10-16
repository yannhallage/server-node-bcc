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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleAdmin, StatutAdmin } from '../../generated/prisma';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @Roles(RoleAdmin.SUPER_ADMIN)
  @ApiOperation({ summary: 'Créer un nouvel administrateur' })
  @ApiResponse({ status: 201, description: 'Administrateur créé avec succès' })
  @ApiResponse({ status: 409, description: 'Email déjà utilisé' })
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }

  @Get()
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Récupérer tous les administrateurs' })
  @ApiResponse({ status: 200, description: 'Liste des administrateurs' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Terme de recherche' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.adminService.findAll(page, limit, search);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Récupérer le profil de l\'administrateur connecté' })
  @ApiResponse({ status: 200, description: 'Profil de l\'administrateur' })
  getProfile(@Param('id') id: string) {
    // Dans un vrai projet, on récupérerait l'ID depuis le token JWT
    return this.adminService.getProfile(id);
  }

  @Get(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Récupérer un administrateur par ID' })
  @ApiResponse({ status: 200, description: 'Administrateur trouvé' })
  @ApiResponse({ status: 404, description: 'Administrateur non trouvé' })
  findOne(@Param('id') id: string) {
    return this.adminService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleAdmin.SUPER_ADMIN, RoleAdmin.MANAGER)
  @ApiOperation({ summary: 'Mettre à jour un administrateur' })
  @ApiResponse({ status: 200, description: 'Administrateur mis à jour' })
  @ApiResponse({ status: 404, description: 'Administrateur non trouvé' })
  update(@Param('id') id: string, @Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.update(id, updateAdminDto);
  }

  @Patch(':id/status')
  @Roles(RoleAdmin.SUPER_ADMIN)
  @ApiOperation({ summary: 'Changer le statut d\'un administrateur' })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  @ApiResponse({ status: 404, description: 'Administrateur non trouvé' })
  updateStatus(@Param('id') id: string, @Body('statut') statut: StatutAdmin) {
    return this.adminService.updateStatus(id, statut);
  }

  @Delete(':id')
  @Roles(RoleAdmin.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer un administrateur' })
  @ApiResponse({ status: 200, description: 'Administrateur supprimé' })
  @ApiResponse({ status: 404, description: 'Administrateur non trouvé' })
  remove(@Param('id') id: string) {
    return this.adminService.remove(id);
  }
}

