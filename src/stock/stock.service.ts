import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockDto } from './dto/create-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { TypeMouvement } from '../../generated/prisma';

@Injectable()
export class StockService {
  constructor(private prisma: PrismaService) {}

  async create(createStockDto: CreateStockDto, adminId: string) {
    // Vérifier que l'article existe
    const article = await this.prisma.article.findUnique({
      where: { id: createStockDto.articleId },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    // Calculer le nouveau stock
    const stockActuel = await this.getStockActuel(createStockDto.articleId);
    let nouveauStock = stockActuel;

    if (createStockDto.typeMouvement === 'ENTREE') {
      nouveauStock += createStockDto.quantiteMouvement;
    } else if (createStockDto.typeMouvement === 'SORTIE') {
      if (stockActuel < createStockDto.quantiteMouvement) {
        throw new BadRequestException('Stock insuffisant pour cette sortie');
      }
      nouveauStock -= createStockDto.quantiteMouvement;
    } else if (createStockDto.typeMouvement === 'AJUSTEMENT') {
      nouveauStock = createStockDto.quantiteMouvement;
    }

    // Créer le mouvement de stock
    const stock = await this.prisma.stock.create({
      data: {
        ...createStockDto,
        quantiteDisponible: nouveauStock,
        adminId,
      },
      include: {
        article: {
          select: {
            id: true,
            titre: true,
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

    // Mettre à jour l'état de l'article si nécessaire
    if (nouveauStock <= 0) {
      await this.prisma.article.update({
        where: { id: createStockDto.articleId },
        data: { etatArticle: 'EN_RUPTURE' },
      });
    } else if (article.etatArticle === 'EN_RUPTURE' && nouveauStock > 0) {
      await this.prisma.article.update({
        where: { id: createStockDto.articleId },
        data: { etatArticle: 'DISPONIBLE' },
      });
    }

    return stock;
  }

  async findAll(page: number = 1, limit: number = 10, articleId?: number, typeMouvement?: TypeMouvement) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (articleId) {
      where.articleId = articleId;
    }

    if (typeMouvement) {
      where.typeMouvement = typeMouvement;
    }

    const [stocks, total] = await Promise.all([
      this.prisma.stock.findMany({
        where,
        skip,
        take: limit,
        include: {
          article: {
            select: {
              id: true,
              titre: true,
              prixUnitaire: true,
            },
          },
          admin: {
            select: {
              id: true,
              nom: true,
            },
          },
        },
        orderBy: { dateMouvement: 'desc' },
      }),
      this.prisma.stock.count({ where }),
    ]);

    return {
      data: stocks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const stock = await this.prisma.stock.findUnique({
      where: { id },
      include: {
        article: {
          select: {
            id: true,
            titre: true,
            prixUnitaire: true,
            etatArticle: true,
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

    if (!stock) {
      throw new NotFoundException('Mouvement de stock non trouvé');
    }

    return stock;
  }

  async update(id: number, updateStockDto: UpdateStockDto) {
    const existingStock = await this.prisma.stock.findUnique({
      where: { id },
    });

    if (!existingStock) {
      throw new NotFoundException('Mouvement de stock non trouvé');
    }

    const stock = await this.prisma.stock.update({
      where: { id },
      data: updateStockDto,
      include: {
        article: {
          select: {
            id: true,
            titre: true,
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

    return stock;
  }

  async remove(id: number) {
    const stock = await this.prisma.stock.findUnique({
      where: { id },
    });

    if (!stock) {
      throw new NotFoundException('Mouvement de stock non trouvé');
    }

    await this.prisma.stock.delete({
      where: { id },
    });

    return { message: 'Mouvement de stock supprimé avec succès' };
  }

  async getStockActuel(articleId: number): Promise<number> {
    const result = await this.prisma.stock.aggregate({
      where: { articleId },
      _sum: {
        quantiteMouvement: true,
      },
    });

    return result._sum.quantiteMouvement || 0;
  }

  async getStockByArticle(articleId: number) {
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    const stockActuel = await this.getStockActuel(articleId);

    const mouvements = await this.prisma.stock.findMany({
      where: { articleId },
      include: {
        admin: {
          select: {
            id: true,
            nom: true,
          },
        },
      },
      orderBy: { dateMouvement: 'desc' },
      take: 10,
    });

    return {
      article: {
        id: article.id,
        titre: article.titre,
        prixUnitaire: article.prixUnitaire,
        etatArticle: article.etatArticle,
      },
      stockActuel,
      derniersMouvements: mouvements,
    };
  }

  async getStockAlertes() {
    const articles = await this.prisma.article.findMany({
      where: {
        statutAffichage: true,
        etatArticle: { not: 'DESACTIVE' },
      },
      select: {
        id: true,
        titre: true,
        prixUnitaire: true,
        quantiteMinimale: true,
      },
    });

    const alertes = [];

    for (const article of articles) {
      const stockActuel = await this.getStockActuel(article.id);
      
      if (stockActuel <= article.quantiteMinimale) {
        alertes.push({
          article: {
            id: article.id,
            titre: article.titre,
            prixUnitaire: article.prixUnitaire,
          },
          stockActuel,
          quantiteMinimale: article.quantiteMinimale,
          niveau: stockActuel === 0 ? 'RUPTURE' : 'FAIBLE',
        });
      }
    }

    return alertes;
  }
}

