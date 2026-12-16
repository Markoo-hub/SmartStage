import 'reflect-metadata';
import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PrismaClient } from '@prisma/client';
import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';

/* ==========================================================================
   1. ACCÈS À LA BASE DE DONNÉES (Prisma + MySQL "smartstage", table "stages")
   ========================================================================== */

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

/* ==========================================================================
   2. VALIDATION DES DONNÉES REÇUES (DTO)
   ========================================================================== */

// Création : tous les champs sont obligatoires
export class CreateStageDto {
  @IsString() @IsNotEmpty() @MaxLength(150)
  titre: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  entreprise: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  ville: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  domaine: string;

  @IsString() @IsNotEmpty() @MaxLength(50)
  duree: string;

  @IsString() @IsNotEmpty()
  description: string;
}

// Modification : chaque champ est facultatif, mais ne peut pas être null
const present = (_: object, valeur: unknown) => valeur !== undefined;

export class UpdateStageDto {
  @ValidateIf(present) @IsString() @IsNotEmpty() @MaxLength(150)
  titre?: string;

  @ValidateIf(present) @IsString() @IsNotEmpty() @MaxLength(100)
  entreprise?: string;

  @ValidateIf(present) @IsString() @IsNotEmpty() @MaxLength(100)
  ville?: string;

  @ValidateIf(present) @IsString() @IsNotEmpty() @MaxLength(100)
  domaine?: string;

  @ValidateIf(present) @IsString() @IsNotEmpty() @MaxLength(50)
  duree?: string;

  @ValidateIf(present) @IsString() @IsNotEmpty()
  description?: string;
}

/* ==========================================================================
   3. SERVICE : logique métier (CRUD sur les offres de stage)
   ========================================================================== */

@Injectable()
export class StagesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.stage.findMany();
  }

  async findOne(id: number) {
    const stage = await this.prisma.stage.findUnique({ where: { id } });
    if (!stage) throw new NotFoundException(`Offre ${id} introuvable`);
    return stage;
  }

  findByVille(ville: string) {
    return this.prisma.stage.findMany({ where: { ville } });
  }

  create(data: CreateStageDto) {
    return this.prisma.stage.create({ data });
  }

  async update(id: number, data: UpdateStageDto) {
    await this.findOne(id);
    return this.prisma.stage.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.stage.delete({ where: { id } });
  }
}

/* ==========================================================================
   4. CONTRÔLEUR : routes HTTP sous /stages
   ========================================================================== */

@Controller('stages')
export class StagesController {
  constructor(private readonly stagesService: StagesService) {}

  @Get()
  findAll() {
    return this.stagesService.findAll();
  }

  @Get('ville/:ville')
  findByVille(@Param('ville') ville: string) {
    return this.stagesService.findByVille(ville);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stagesService.findOne(id);
  }

  @Post()
  create(@Body() data: CreateStageDto) {
    return this.stagesService.create(data);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateStageDto) {
    return this.stagesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.stagesService.remove(id);
  }
}

/* ==========================================================================
   5. MODULE PRINCIPAL ET DÉMARRAGE (http://localhost:3000)
   ========================================================================== */

@Module({
  controllers: [StagesController],
  providers: [PrismaService, StagesService],
})
export class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: 'http://localhost:5173' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(3000);
}
bootstrap();
