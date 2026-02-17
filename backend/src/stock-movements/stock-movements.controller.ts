import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { StockMovementsService } from './stock-movements.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, MovementType } from '../common/enums';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stock-movements')
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.EMPLOYEE)
  create(@Body() dto: CreateStockMovementDto, @Request() req: any) {
    // Empleados solo pueden sumar stock (IN)
    if (req.user.role === Role.EMPLOYEE && dto.type !== MovementType.IN) {
      throw new ForbiddenException('Los empleados solo pueden registrar entradas de stock');
    }
    dto.performedById = req.user.id;
    return this.stockMovementsService.create(dto);
  }

  @Get()
  findAll() {
    return this.stockMovementsService.findAll();
  }

  @Get('product/:productId')
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.stockMovementsService.findByProduct(productId);
  }
}
