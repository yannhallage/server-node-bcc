import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { ArticleModule } from './article/article.module';
import { CategorieModule } from './categorie/categorie.module';
import { StockModule } from './stock/stock.module';
import { CommandeModule } from './commande/commande.module';
import { FactureModule } from './facture/facture.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    PrismaModule,
    AuthModule,
    AdminModule,
    ArticleModule,
    CategorieModule,
    StockModule,
    CommandeModule,
    FactureModule,
  ],
})
export class AppModule {}

