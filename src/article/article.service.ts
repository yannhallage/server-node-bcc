import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { EtatArticle } from '../../generated/prisma';

@Injectable()
export class ArticleService {
  constructor(private prisma: PrismaService) {}

  async create(createArticleDto: CreateArticleDto, adminId: string) {
    const article = await this.prisma.article.create({
      data: {
        ...createArticleDto,
        adminCreateurId: adminId,
      },
      include: {
        categorie: true,
        adminCreateur: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
      },
    });

    return article;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, categorieId?: number) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { titre: { contains: search, mode: 'insensitive' as const } },
        { descriptionCourte: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    if (categorieId) {
      where.categorieId = categorieId;
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        skip,
        take: limit,
        include: {
          categorie: {
            select: {
              id: true,
              nom: true,
              slug: true,
            },
          },
          adminCreateur: {
            select: {
              id: true,
              nom: true,
            },
          },
          _count: {
            select: {
              stocks: true,
              lignesCommande: true,
            },
          },
        },
        orderBy: { dateCreation: 'desc' },
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      data: articles,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        categorie: true,
        adminCreateur: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
        stocks: {
          orderBy: { dateMouvement: 'desc' },
          take: 10,
          include: {
            admin: {
              select: {
                id: true,
                nom: true,
              },
            },
          },
        },
        _count: {
          select: {
            lignesCommande: true,
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    return article;
  }

  async update(id: number, updateArticleDto: UpdateArticleDto) {
    const existingArticle = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!existingArticle) {
      throw new NotFoundException('Article non trouvé');
    }

    const article = await this.prisma.article.update({
      where: { id },
      data: {
        ...updateArticleDto,
        dateModification: new Date(),
      },
      include: {
        categorie: true,
        adminCreateur: {
          select: {
            id: true,
            nom: true,
            email: true,
          },
        },
      },
    });

    return article;
  }

  async remove(id: number) {
    const article = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    // Vérifier s'il y a des commandes liées à cet article
    const commandesLiees = await this.prisma.ligneCommande.findFirst({
      where: { articleId: id },
    });

    if (commandesLiees) {
      throw new ConflictException('Impossible de supprimer cet article car il est lié à des commandes');
    }

    await this.prisma.article.delete({
      where: { id },
    });

    return { message: 'Article supprimé avec succès' };
  }

  async updateStatus(id: number, statutAffichage: boolean) {
    const article = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    return this.prisma.article.update({
      where: { id },
      data: { statutAffichage },
      select: {
        id: true,
        titre: true,
        statutAffichage: true,
      },
    });
  }

  async updateEtat(id: number, etatArticle: EtatArticle) {
    const article = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    return this.prisma.article.update({
      where: { id },
      data: { etatArticle },
      select: {
        id: true,
        titre: true,
        etatArticle: true,
      },
    });
  }

  async getStockInfo(id: number) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        stocks: {
          orderBy: { dateMouvement: 'desc' },
          take: 5,
          include: {
            admin: {
              select: {
                id: true,
                nom: true,
              },
            },
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException('Article non trouvé');
    }

    // Calculer le stock actuel
    const stockActuel = await this.prisma.stock.aggregate({
      where: { articleId: id },
      _sum: {
        quantiteMouvement: true,
      },
    });

    return {
      article: {
        id: article.id,
        titre: article.titre,
      },
      stockActuel: stockActuel._sum.quantiteMouvement || 0,
      derniersMouvements: article.stocks,
    };
  }
}

