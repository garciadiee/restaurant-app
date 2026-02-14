import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StockMovement } from './stock-movement.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { MovementType } from '../common/enums';

@Injectable()
export class StockMovementsService {
  constructor(
    @InjectRepository(StockMovement)
    private readonly movementsRepo: Repository<StockMovement>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateStockMovementDto) {
    // Use a transaction so stock update + movement insert are atomic
    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneBy(Product, { id: dto.productId });
      if (!product) throw new NotFoundException(`Product #${dto.productId} not found`);

      const user = await manager.findOneBy(User, { id: dto.performedById });
      if (!user) throw new NotFoundException(`User #${dto.performedById} not found`);

      if (dto.type === MovementType.OUT) {
        if (Number(product.stock) < dto.quantity) {
          throw new BadRequestException(
            `Insufficient stock. Available: ${product.stock}, requested: ${dto.quantity}`,
          );
        }
        product.stock = Number(product.stock) - dto.quantity;
      } else {
        product.stock = Number(product.stock) + dto.quantity;
      }

      await manager.save(Product, product);

      const movement = manager.create(StockMovement, {
        product,
        type: dto.type,
        quantity: dto.quantity,
        reason: dto.reason,
        performedBy: user,
      });

      return manager.save(StockMovement, movement);
    });
  }

  findAll() {
    return this.movementsRepo.find({ order: { createdAt: 'DESC' } });
  }

  findByProduct(productId: number) {
    return this.movementsRepo.find({
      where: { product: { id: productId } },
      order: { createdAt: 'DESC' },
    });
  }
}
