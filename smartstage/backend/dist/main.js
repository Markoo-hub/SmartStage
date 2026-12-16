"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = exports.StagesController = exports.StagesService = exports.UpdateStageDto = exports.CreateStageDto = exports.PrismaService = void 0;
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
/* ==========================================================================
   1. ACCÈS À LA BASE DE DONNÉES (Prisma + MySQL "smartstage", table "stages")
   ========================================================================== */
let PrismaService = class PrismaService extends client_1.PrismaClient {
    async onModuleInit() {
        await this.$connect();
    }
    async onModuleDestroy() {
        await this.$disconnect();
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)()
], PrismaService);
/* ==========================================================================
   2. VALIDATION DES DONNÉES REÇUES (DTO)
   ========================================================================== */
// Création : tous les champs sont obligatoires
class CreateStageDto {
    titre;
    entreprise;
    ville;
    domaine;
    duree;
    description;
}
exports.CreateStageDto = CreateStageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], CreateStageDto.prototype, "titre", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateStageDto.prototype, "entreprise", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateStageDto.prototype, "ville", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateStageDto.prototype, "domaine", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CreateStageDto.prototype, "duree", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateStageDto.prototype, "description", void 0);
// Modification : chaque champ est facultatif, mais ne peut pas être null
const present = (_, valeur) => valeur !== undefined;
class UpdateStageDto {
    titre;
    entreprise;
    ville;
    domaine;
    duree;
    description;
}
exports.UpdateStageDto = UpdateStageDto;
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "titre", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "entreprise", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "ville", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "domaine", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "duree", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)(present),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateStageDto.prototype, "description", void 0);
/* ==========================================================================
   3. SERVICE : logique métier (CRUD sur les offres de stage)
   ========================================================================== */
let StagesService = class StagesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.stage.findMany();
    }
    async findOne(id) {
        const stage = await this.prisma.stage.findUnique({ where: { id } });
        if (!stage)
            throw new common_1.NotFoundException(`Offre ${id} introuvable`);
        return stage;
    }
    findByVille(ville) {
        return this.prisma.stage.findMany({ where: { ville } });
    }
    create(data) {
        return this.prisma.stage.create({ data });
    }
    async update(id, data) {
        await this.findOne(id);
        return this.prisma.stage.update({ where: { id }, data });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.stage.delete({ where: { id } });
    }
};
exports.StagesService = StagesService;
exports.StagesService = StagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [PrismaService])
], StagesService);
/* ==========================================================================
   4. CONTRÔLEUR : routes HTTP sous /stages
   ========================================================================== */
let StagesController = class StagesController {
    stagesService;
    constructor(stagesService) {
        this.stagesService = stagesService;
    }
    findAll() {
        return this.stagesService.findAll();
    }
    findByVille(ville) {
        return this.stagesService.findByVille(ville);
    }
    findOne(id) {
        return this.stagesService.findOne(id);
    }
    create(data) {
        return this.stagesService.create(data);
    }
    update(id, data) {
        return this.stagesService.update(id, data);
    }
    remove(id) {
        return this.stagesService.remove(id);
    }
};
exports.StagesController = StagesController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('ville/:ville'),
    __param(0, (0, common_1.Param)('ville')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "findByVille", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStageDto]),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, UpdateStageDto]),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], StagesController.prototype, "remove", null);
exports.StagesController = StagesController = __decorate([
    (0, common_1.Controller)('stages'),
    __metadata("design:paramtypes", [StagesService])
], StagesController);
/* ==========================================================================
   5. MODULE PRINCIPAL ET DÉMARRAGE (http://localhost:3000)
   ========================================================================== */
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        controllers: [StagesController],
        providers: [PrismaService, StagesService],
    })
], AppModule);
async function bootstrap() {
    const app = await core_1.NestFactory.create(AppModule);
    app.enableCors({ origin: 'http://localhost:5173' });
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    await app.listen(3000);
}
bootstrap();
