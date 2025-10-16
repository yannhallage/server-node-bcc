import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { RoleAdmin, StatutAdmin } from '../../generated/prisma';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async create(createAdminDto: CreateAdminDto) {
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email: createAdminDto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Un administrateur avec cet email existe déjà');
    }

    const hashedPassword = await bcrypt.hash(
      createAdminDto.motDePasse,
      parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12')),
    );

    const admin = await this.prisma.admin.create({
      data: {
        ...createAdminDto,
        motDePasse: hashedPassword,
      },
    });

    const { motDePasse, ...result } = admin;
    return result;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? {
          OR: [
            { nom: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [admins, total] = await Promise.all([
      this.prisma.admin.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          nom: true,
          email: true,
          telephone: true,
          role: true,
          photoProfil: true,
          statut: true,
          dateCreation: true,
          dateDerniereConnexion: true,
        },
        orderBy: { dateCreation: 'desc' },
      }),
      this.prisma.admin.count({ where }),
    ]);

    return {
      data: admins,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
      select: {
        id: true,
        nom: true,
        email: true,
        telephone: true,
        role: true,
        photoProfil: true,
        statut: true,
        dateCreation: true,
        dateDerniereConnexion: true,
      },
    });

    if (!admin) {
      throw new NotFoundException('Administrateur non trouvé');
    }

    return admin;
  }

  async update(id: string, updateAdminDto: UpdateAdminDto) {
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { id },
    });

    if (!existingAdmin) {
      throw new NotFoundException('Administrateur non trouvé');
    }

    if (updateAdminDto.email && updateAdminDto.email !== existingAdmin.email) {
      const emailExists = await this.prisma.admin.findUnique({
        where: { email: updateAdminDto.email },
      });

      if (emailExists) {
        throw new ConflictException('Un administrateur avec cet email existe déjà');
      }
    }

    const updateData: any = { ...updateAdminDto };

    if (updateAdminDto.motDePasse) {
      updateData.motDePasse = await bcrypt.hash(
        updateAdminDto.motDePasse,
        parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12')),
      );
    }

    const admin = await this.prisma.admin.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        nom: true,
        email: true,
        telephone: true,
        role: true,
        photoProfil: true,
        statut: true,
        dateCreation: true,
        dateDerniereConnexion: true,
      },
    });

    return admin;
  }

  async remove(id: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
    });

    if (!admin) {
      throw new NotFoundException('Administrateur non trouvé');
    }

    await this.prisma.admin.delete({
      where: { id },
    });

    return { message: 'Administrateur supprimé avec succès' };
  }

  async updateStatus(id: string, statut: StatutAdmin) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
    });

    if (!admin) {
      throw new NotFoundException('Administrateur non trouvé');
    }

    return this.prisma.admin.update({
      where: { id },
      data: { statut },
      select: {
        id: true,
        nom: true,
        email: true,
        statut: true,
      },
    });
  }

  async getProfile(id: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
      select: {
        id: true,
        nom: true,
        email: true,
        telephone: true,
        role: true,
        photoProfil: true,
        statut: true,
        dateCreation: true,
        dateDerniereConnexion: true,
      },
    });

    if (!admin) {
      throw new NotFoundException('Administrateur non trouvé');
    }

    return admin;
  }
}

