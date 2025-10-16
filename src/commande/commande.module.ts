import { Module } from '@nestjs/common';
import { CommandeService } from './commande.service';
import { CommandeController } from './commande.controller';

@Module({
  providers: [CommandeService],
  controllers: [CommandeController],
  exports: [CommandeService],
})
export class CommandeModule {}

