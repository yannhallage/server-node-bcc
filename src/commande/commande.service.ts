import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommandeDto } from './dto/create-commande.dto';
import { UpdateCommandeDto } from './dto/update-commande.dto';
import { StatutCommande, ModePaiement } from '../../generated/prisma';

@Injectable()
export class CommandeService {
  constructor(private prisma: PrismaService) {}

  async create(createCommandeDto: CreateCommandeDto, adminId?: string) {
    // Vérifier que le client existe
    const client = await this.prisma.clientTemporaire.findUnique({
      where: { id: createCommandeDto.clientId },
    });

    if (!client) {
      throw new NotFoundException('Client non trouvé');
    }

    // Vérifier que tous les articles existent et sont disponibles
    for (const ligne of createCommandeDto.lignesCommande) {
      const article = await this.prisma.article.findUnique({
        where: { id: ligne.articleId },
      });

      if (!article) {
        throw new NotFoundException(`Article avec l'ID ${ligne.articleId} non trouvé`);
      }

      if (article.etatArticle !== 'DISPONIBLE') {
        throw new BadRequestException(`L'article "${article.titre}" n'est pas disponible`);
      }

      if (!article.statutAffichage) {
        throw new BadRequestException(`L'article "${article.titre}" n'est pas affiché`);
      }
    }

    // Générer un code de commande unique
    const codeCommande = await this.generateCodeCommande();

    // Calculer le montant total
    let montantTotal = 0;
    for (const ligne of createCommandeDto.lignesCommande) {
      const article = await this.prisma.article.findUnique({
        where: { id: ligne.articleId },
      });
      montantTotal += Number(article.prixUnitaire) * ligne.quantite;
    }

    // Ajouter les frais de livraison si fournis
    if (createCommandeDto.fraisLivraison) {
      montantTotal += Number(createCommandeDto.fraisLivraison);
    }

    const commande = await this.prisma.commande.create({
      data: {
        codeCommande,
        clientId: createCommandeDto.clientId,
        modePaiement: createCommandeDto.modePaiement || 'NON_DEFINI',
        montantTotal,
        fraisLivraison: createCommandeDto.fraisLivraison,
        commentaireAdmin: createCommandeDto.commentaireAdmin,
        lienWhatsapp: createCommandeDto.lienWhatsapp,
        adminId,
        lignesCommande: {
          create: createCommandeDto.lignesCommande.map(ligne => ({
            articleId: ligne.articleId,
            quantite: ligne.quantite,
            prixUnitaire: ligne.prixUnitaire,
          })),
        },
      },
      include: {
        client: true,
        admin: {
          select: {
            id: true,
            nom: true,
          },
        },
        lignesCommande: {
          include: {
            article: {
              select: {
                id: true,
                titre: true,
                prixUnitaire: true,
                imagePrincipale: true,
              },
            },
          },
        },
        facture: true,
      },
    });

    return commande;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, statut?: StatutCommande) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { codeCommande: { contains: search, mode: 'insensitive' as const } },
        { client: { nomComplet: { contains: search, mode: 'insensitive' as const } } },
        { client: { telephone: { contains: search, mode: 'insensitive' as const } } },
      ];
    }

    if (statut) {
      where.statutCommande = statut;
    }

    const [commandes, total] = await Promise.all([
      this.prisma.commande.findMany({
        where,
        skip,
        take: limit,
        include: {
          client: {
            select: {
              id: true,
              nomComplet: true,
              telephone: true,
              email: true,
            },
          },
          admin: {
            select: {
              id: true,
              nom: true,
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
          facture: {
            select: {
              id: true,
              codeFacture: true,
              statutFacture: true,
            },
          },
        },
        orderBy: { dateCommande: 'desc' },
      }),
      this.prisma.commande.count({ where }),
    ]);

    return {
      data: commandes,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const commande = await this.prisma.commande.findUnique({
      where: { id },
      include: {
        client: true,
        admin: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
        lignesCommande: {
          include: {
            article: {
              select: {
                id: true,
                titre: true,
                descriptionCourte: true,
                prixUnitaire: true,
                imagePrincipale: true,
                etatArticle: true,
              },
            },
          },
        },
        facture: true,
      },
    });

    if (!commande) {
      throw new NotFoundException('Commande non trouvée');
    }

    return commande;
  }

  async findByCode(codeCommande: string) {
    const commande = await this.prisma.commande.findUnique({
      where: { codeCommande },
      include: {
        client: true,
        admin: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
        lignesCommande: {
          include: {
            article: {
              select: {
                id: true,
                titre: true,
                descriptionCourte: true,
                prixUnitaire: true,
                imagePrincipale: true,
                etatArticle: true,
              },
            },
          },
        },
        facture: true,
      },
    });

    if (!commande) {
      throw new NotFoundException('Commande non trouvée');
    }

    return commande;
  }

  async update(id: number, updateCommandeDto: UpdateCommandeDto) {
    const existingCommande = await this.prisma.commande.findUnique({
      where: { id },
    });

    if (!existingCommande) {
      throw new NotFoundException('Commande non trouvée');
    }

    const commande = await this.prisma.commande.update({
      where: { id },
      data: updateCommandeDto,
      include: {
        client: true,
        admin: {
          select: {
            id: true,
            nom: true,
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
        facture: true,
      },
    });

    return commande;
  }

  async updateStatus(id: number, statutCommande: StatutCommande, adminId?: string) {
    const commande = await this.prisma.commande.findUnique({
      where: { id },
    });

    if (!commande) {
      throw new NotFoundException('Commande non trouvée');
    }

    const updateData: any = { statutCommande };

    if (statutCommande === 'VALIDEE') {
      updateData.dateValidation = new Date();
    }

    if (adminId) {
      updateData.adminId = adminId;
    }

    return this.prisma.commande.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        admin: {
          select: {
            id: true,
            nom: true,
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
        facture: true,
      },
    });
  }

  async remove(id: number) {
    const commande = await this.prisma.commande.findUnique({
      where: { id },
    });

    if (!commande) {
      throw new NotFoundException('Commande non trouvée');
    }

    if (commande.statutCommande === 'VALIDEE') {
      throw new BadRequestException('Impossible de supprimer une commande validée');
    }

    await this.prisma.commande.delete({
      where: { id },
    });

    return { message: 'Commande supprimée avec succès' };
  }

  async getStats() {
    const [
      totalCommandes,
      commandesEnAttente,
      commandesValidees,
      commandesLivrees,
      commandesAnnulees,
      chiffreAffaires,
    ] = await Promise.all([
      this.prisma.commande.count(),
      this.prisma.commande.count({ where: { statutCommande: 'EN_ATTENTE' } }),
      this.prisma.commande.count({ where: { statutCommande: 'VALIDEE' } }),
      this.prisma.commande.count({ where: { statutCommande: 'LIVREE' } }),
      this.prisma.commande.count({ where: { statutCommande: 'ANNULEE' } }),
      this.prisma.commande.aggregate({
        where: {
          statutCommande: { in: ['VALIDEE', 'LIVREE'] },
        },
        _sum: {
          montantTotal: true,
        },
      }),
    ]);

    return {
      totalCommandes,
      commandesEnAttente,
      commandesValidees,
      commandesLivrees,
      commandesAnnulees,
      chiffreAffaires: chiffreAffaires._sum.montantTotal || 0,
    };
  }

  private async generateCodeCommande(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    const prefix = `CMD${year}${month}${day}`;
    
    const lastCommande = await this.prisma.commande.findFirst({
      where: {
        codeCommande: {
          startsWith: prefix,
        },
      },
      orderBy: { codeCommande: 'desc' },
    });

    let sequence = 1;
    if (lastCommande) {
      const lastSequence = parseInt(lastCommande.codeCommande.slice(-4));
      sequence = lastSequence + 1;
    }

    return `${prefix}${String(sequence).padStart(4, '0')}`;
  }
}

