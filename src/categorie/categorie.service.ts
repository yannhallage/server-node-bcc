import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';

@Injectable()
export class CategorieService {
  constructor(private prisma: PrismaService) {}

  async create(createCategorieDto: CreateCategorieDto, adminId: string) {
    // Vérifier si une catégorie parent existe
    if (createCategorieDto.categorieParentId) {
      const parentCategorie = await this.prisma.categorie.findUnique({
        where: { id: createCategorieDto.categorieParentId },
      });

      if (!parentCategorie) {
        throw new NotFoundException('Catégorie parent non trouvée');
      }
    }

    // Générer un slug si non fourni
    let slug = createCategorieDto.slug;
    if (!slug) {
      slug = this.generateSlug(createCategorieDto.nom);
    }

    // Vérifier l'unicité du slug
    const existingSlug = await this.prisma.categorie.findUnique({
      where: { slug },
    });

    if (existingSlug) {
      throw new ConflictException('Une catégorie avec ce slug existe déjà');
    }

    const categorie = await this.prisma.categorie.create({
      data: {
        ...createCategorieDto,
        slug,
        adminCreateurId: adminId,
      },
      include: {
        parent: {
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
            articles: true,
          },
        },
      },
    });

    return categorie;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, parentId?: number) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { nom: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    if (parentId !== undefined) {
      if (parentId === 0) {
        where.categorieParentId = null;
      } else {
        where.categorieParentId = parentId;
      }
    }

    const [categories, total] = await Promise.all([
      this.prisma.categorie.findMany({
        where,
        skip,
        take: limit,
        include: {
          parent: {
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
              articles: true,
              sousCategories: true,
            },
          },
        },
        orderBy: [
          { ordreAffichage: 'asc' },
          { dateCreation: 'desc' },
        ],
      }),
      this.prisma.categorie.count({ where }),
    ]);

    return {
      data: categories,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const categorie = await this.prisma.categorie.findUnique({
      where: { id },
      include: {
        parent: {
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
            email: true,
          },
        },
        articles: {
          select: {
            id: true,
            titre: true,
            prixUnitaire: true,
            etatArticle: true,
            statutAffichage: true,
          },
          take: 10,
        },
        sousCategories: {
          select: {
            id: true,
            nom: true,
            slug: true,
            statutAffichage: true,
            _count: {
              select: {
                articles: true,
              },
            },
          },
        },
        _count: {
          select: {
            articles: true,
          },
        },
      },
    });

    if (!categorie) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    return categorie;
  }

  async findBySlug(slug: string) {
    const categorie = await this.prisma.categorie.findUnique({
      where: { slug },
      include: {
        parent: {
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
        articles: {
          where: {
            statutAffichage: true,
            etatArticle: 'DISPONIBLE',
          },
          select: {
            id: true,
            titre: true,
            descriptionCourte: true,
            prixUnitaire: true,
            imagePrincipale: true,
          },
        },
        sousCategories: {
          where: {
            statutAffichage: true,
          },
          select: {
            id: true,
            nom: true,
            slug: true,
            _count: {
              select: {
                articles: true,
              },
            },
          },
        },
        _count: {
          select: {
            articles: true,
          },
        },
      },
    });

    if (!categorie) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    return categorie;
  }

  async update(id: number, updateCategorieDto: UpdateCategorieDto) {
    const existingCategorie = await this.prisma.categorie.findUnique({
      where: { id },
    });

    if (!existingCategorie) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    // Vérifier si une catégorie parent existe
    if (updateCategorieDto.categorieParentId) {
      const parentCategorie = await this.prisma.categorie.findUnique({
        where: { id: updateCategorieDto.categorieParentId },
      });

      if (!parentCategorie) {
        throw new NotFoundException('Catégorie parent non trouvée');
      }

      // Éviter les références circulaires
      if (updateCategorieDto.categorieParentId === id) {
        throw new ConflictException('Une catégorie ne peut pas être sa propre sous-catégorie');
      }
    }

    // Générer un slug si fourni et différent
    let slug = updateCategorieDto.slug;
    if (updateCategorieDto.nom && !slug) {
      slug = this.generateSlug(updateCategorieDto.nom);
    }

    // Vérifier l'unicité du slug si fourni
    if (slug && slug !== existingCategorie.slug) {
      const existingSlug = await this.prisma.categorie.findUnique({
        where: { slug },
      });

      if (existingSlug) {
        throw new ConflictException('Une catégorie avec ce slug existe déjà');
      }
    }

    const categorie = await this.prisma.categorie.update({
      where: { id },
      data: {
        ...updateCategorieDto,
        slug,
        dateModification: new Date(),
      },
      include: {
        parent: {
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
            articles: true,
          },
        },
      },
    });

    return categorie;
  }

  async remove(id: number) {
    const categorie = await this.prisma.categorie.findUnique({
      where: { id },
    });

    if (!categorie) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    // Vérifier s'il y a des articles liés à cette catégorie
    const articlesLiees = await this.prisma.article.findFirst({
      where: { categorieId: id },
    });

    if (articlesLiees) {
      throw new ConflictException('Impossible de supprimer cette catégorie car elle contient des articles');
    }

    // Vérifier s'il y a des sous-catégories
    const sousCategories = await this.prisma.categorie.findFirst({
      where: { categorieParentId: id },
    });

    if (sousCategories) {
      throw new ConflictException('Impossible de supprimer cette catégorie car elle contient des sous-catégories');
    }

    await this.prisma.categorie.delete({
      where: { id },
    });

    return { message: 'Catégorie supprimée avec succès' };
  }

  async updateStatus(id: number, statutAffichage: boolean) {
    const categorie = await this.prisma.categorie.findUnique({
      where: { id },
    });

    if (!categorie) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    return this.prisma.categorie.update({
      where: { id },
      data: { statutAffichage },
      select: {
        id: true,
        nom: true,
        statutAffichage: true,
      },
    });
  }

  async getHierarchy() {
    const categories = await this.prisma.categorie.findMany({
      where: {
        statutAffichage: true,
        categorieParentId: null,
      },
      include: {
        sousCategories: {
          where: {
            statutAffichage: true,
          },
          select: {
            id: true,
            nom: true,
            slug: true,
            _count: {
              select: {
                articles: true,
              },
            },
          },
          orderBy: { ordreAffichage: 'asc' },
        },
        _count: {
          select: {
            articles: true,
          },
        },
      },
      orderBy: { ordreAffichage: 'asc' },
    });

    return categories;
  }

  private generateSlug(nom: string): string {
    return nom
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
}

