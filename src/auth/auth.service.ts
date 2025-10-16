import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AdminService } from '../admin/admin.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private adminService: AdminService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const admin = await this.prisma.admin.findUnique({
      where: { email },
    });

    if (admin && await bcrypt.compare(password, admin.motDePasse)) {
      const { motDePasse, ...result } = admin;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto, ipAddress?: string, device?: string) {
    const admin = await this.validateUser(loginDto.email, loginDto.password);
    if (!admin) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    if (admin.statut !== 'ACTIF') {
      throw new UnauthorizedException('Compte désactivé');
    }

    // Mettre à jour la dernière connexion
    await this.prisma.admin.update({
      where: { id: admin.id },
      data: { dateDerniereConnexion: new Date() },
    });

    const payload = { 
      sub: admin.id, 
      email: admin.email, 
      role: admin.role,
      nom: admin.nom 
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(admin.id, ipAddress, device);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      admin: {
        id: admin.id,
        nom: admin.nom,
        email: admin.email,
        role: admin.role,
        statut: admin.statut,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email: registerDto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Un administrateur avec cet email existe déjà');
    }

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12')),
    );

    const admin = await this.prisma.admin.create({
      data: {
        nom: registerDto.nom,
        email: registerDto.email,
        motDePasse: hashedPassword,
        telephone: registerDto.telephone,
        role: registerDto.role || 'MANAGER',
      },
    });

    const { motDePasse, ...result } = admin;
    return result;
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const refreshToken = await this.prisma.refreshToken.findFirst({
      where: {
        tokenHash: await this.hashToken(refreshTokenDto.refresh_token),
        isRevoked: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        admin: true,
      },
    });

    if (!refreshToken) {
      throw new UnauthorizedException('Token de rafraîchissement invalide');
    }

    if (refreshToken.admin.statut !== 'ACTIF') {
      throw new UnauthorizedException('Compte désactivé');
    }

    const payload = {
      sub: refreshToken.admin.id,
      email: refreshToken.admin.email,
      role: refreshToken.admin.role,
      nom: refreshToken.admin.nom,
    };

    const accessToken = this.jwtService.sign(payload);
    const newRefreshToken = await this.generateRefreshToken(
      refreshToken.admin.id,
      refreshToken.ipAddress,
      refreshToken.device,
    );

    // Révoquer l'ancien token
    await this.prisma.refreshToken.update({
      where: { id: refreshToken.id },
      data: { isRevoked: true },
    });

    return {
      access_token: accessToken,
      refresh_token: newRefreshToken,
    };
  }

  async logout(refreshToken: string) {
    const tokenHash = await this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { isRevoked: true },
    });
  }

  async logoutAll(adminId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { adminId },
      data: { isRevoked: true },
    });
  }

  private async generateRefreshToken(adminId: string, ipAddress?: string, device?: string): Promise<string> {
    const token = this.jwtService.sign(
      { sub: adminId },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'default-refresh-secret-key-for-development',
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
      },
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 jours

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: await this.hashToken(token),
        adminId,
        expiresAt,
        device,
        ipAddress,
      },
    });

    return token;
  }

  private async hashToken(token: string): Promise<string> {
    return bcrypt.hash(token, 10);
  }
}

