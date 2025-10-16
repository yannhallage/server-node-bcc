import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFactureDto } from './dto/create-facture.dto';
import { UpdateFactureDto } from './dto/update-facture.dto';
import { StatutFacture, ModePaiement } from '../../generated/prisma';

@Injectable()
export class FactureService {
  constructor(private prisma: PrismaService) {}

  async create(createFactureDto: CreateFactureDto, adminId: string) {
    // Vérifier que la commande existe
    const commande = await this.prisma.commande.findUnique({
      where: { id: createFactureDto.commandeId },
      include: {
        lignesCommande: {
          include: {
            article: true,
          },
        },
      },
    });

    if (!commande) {
      throw new NotFoundException('Commande non trouvée');
    }

    // Vérifier que la commande n'a pas déjà une facture
    const existingFacture = await this.prisma.facture.findUnique({
      where: { commandeId: createFactureDto.commandeId },
    });

    if (existingFacture) {
      throw new BadRequestException('Cette commande a déjà une facture');
    }

    // Vérifier que la commande est validée
    if (commande.statutCommande !== 'VALIDEE') {
      throw new BadRequestException('Seules les commandes validées peuvent être facturées');
    }

    // Générer un code de facture unique
    const codeFacture = await this.generateCodeFacture();

    // Calculer les montants
    const montantHT = Number(commande.montantTotal);
    const tauxTVA = createFactureDto.tauxTVA || 18; // TVA par défaut de 18%
    const montantTTC = montantHT * (1 + tauxTVA / 100);

    const facture = await this.prisma.facture.create({
      data: {
        codeFacture,
        montantHT,
        montantTTC,
        tauxTVA,
        modePaiement: createFactureDto.modePaiement,
        commentaireFacture: createFactureDto.commentaireFacture,
        commandeId: createFactureDto.commandeId,
        adminId,
      },
      include: {
        commande: {
          include: {
            client: true,
            lignesCommande: {
              include: {
                article: {
                  select: {
                    id: true,
                    titre: true,
                    prixUnitaire: true,
                  },
                },
              },
            },
          },
        },
        admin: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
      },
    });

    return facture;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, statut?: StatutFacture) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { codeFacture: { contains: search, mode: 'insensitive' as const } },
        { commande: { codeCommande: { contains: search, mode: 'insensitive' as const } } },
        { commande: { client: { nomComplet: { contains: search, mode: 'insensitive' as const } } } },
      ];
    }

    if (statut) {
      where.statutFacture = statut;
    }

    const [factures, total] = await Promise.all([
      this.prisma.facture.findMany({
        where,
        skip,
        take: limit,
        include: {
          commande: {
            include: {
              client: {
                select: {
                  id: true,
                  nomComplet: true,
                  telephone: true,
                  email: true,
                },
              },
              lignesCommande: {
                include: {
                  article: {
                    select: {
                      id: true,
                      titre: true,
                      prixUnitaire: true,
                    },
                  },
                },
              },
            },
          },
          admin: {
            select: {
              id: true,
              nom: true,
            },
          },
        },
        orderBy: { dateFacture: 'desc' },
      }),
      this.prisma.facture.count({ where }),
    ]);

    return {
      data: factures,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const facture = await this.prisma.facture.findUnique({
      where: { id },
      include: {
        commande: {
          include: {
            client: true,
            lignesCommande: {
              include: {
                article: {
                  select: {
                    id: true,
                    titre: true,
                    descriptionCourte: true,
                    prixUnitaire: true,
                    imagePrincipale: true,
                  },
                },
              },
            },
          },
        },
        admin: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
      },
    });

    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    return facture;
  }

  async findByCode(codeFacture: string) {
    const facture = await this.prisma.facture.findUnique({
      where: { codeFacture },
      include: {
        commande: {
          include: {
            client: true,
            lignesCommande: {
              include: {
                article: {
                  select: {
                    id: true,
                    titre: true,
                    descriptionCourte: true,
                    prixUnitaire: true,
                    imagePrincipale: true,
                  },
                },
              },
            },
          },
        },
        admin: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
      },
    });

    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    return facture;
  }

  async update(id: number, updateFactureDto: UpdateFactureDto) {
    const existingFacture = await this.prisma.facture.findUnique({
      where: { id },
    });

    if (!existingFacture) {
      throw new NotFoundException('Facture non trouvée');
    }

    const facture = await this.prisma.facture.update({
      where: { id },
      data: updateFactureDto,
      include: {
        commande: {
          include: {
            client: true,
            lignesCommande: {
              include: {
                article: {
                  select: {
                    id: true,
                    titre: true,
                    prixUnitaire: true,
                  },
                },
              },
            },
          },
        },
        admin: {
          select: {
            id: true,
            nom: true,
          },
        },
      },
    });

    return facture;
  }

  async updateStatus(id: number, statutFacture: StatutFacture) {
    const facture = await this.prisma.facture.findUnique({
      where: { id },
    });

    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    return this.prisma.facture.update({
      where: { id },
      data: { statutFacture },
      include: {
        commande: {
          include: {
            client: true,
          },
        },
        admin: {
          select: {
            id: true,
            nom: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    const facture = await this.prisma.facture.findUnique({
      where: { id },
    });

    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    if (facture.statutFacture === 'PAYEE') {
      throw new BadRequestException('Impossible de supprimer une facture payée');
    }

    await this.prisma.facture.delete({
      where: { id },
    });

    return { message: 'Facture supprimée avec succès' };
  }

  async getStats() {
    const [
      totalFactures,
      facturesEnAttente,
      facturesPayees,
      facturesAnnulees,
      chiffreAffairesTTC,
      chiffreAffairesHT,
    ] = await Promise.all([
      this.prisma.facture.count(),
      this.prisma.facture.count({ where: { statutFacture: 'EN_ATTENTE' } }),
      this.prisma.facture.count({ where: { statutFacture: 'PAYEE' } }),
      this.prisma.facture.count({ where: { statutFacture: 'ANNULEE' } }),
      this.prisma.facture.aggregate({
        where: {
          statutFacture: 'PAYEE',
        },
        _sum: {
          montantTTC: true,
        },
      }),
      this.prisma.facture.aggregate({
        where: {
          statutFacture: 'PAYEE',
        },
        _sum: {
          montantHT: true,
        },
      }),
    ]);

    return {
      totalFactures,
      facturesEnAttente,
      facturesPayees,
      facturesAnnulees,
      chiffreAffairesTTC: chiffreAffairesTTC._sum.montantTTC || 0,
      chiffreAffairesHT: chiffreAffairesHT._sum.montantHT || 0,
    };
  }

  private async generateCodeFacture(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    const prefix = `FAC${year}${month}${day}`;
    
    const lastFacture = await this.prisma.facture.findFirst({
      where: {
        codeFacture: {
          startsWith: prefix,
        },
      },
      orderBy: { codeFacture: 'desc' },
    });

    let sequence = 1;
    if (lastFacture) {
      const lastSequence = parseInt(lastFacture.codeFacture.slice(-4));
      sequence = lastSequence + 1;
    }

    return `${prefix}${String(sequence).padStart(4, '0')}`;
  }
}

