import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PurchaseRequest } from './purchase-request.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { CreatePurchaseRequestDto } from './dto/create-purchase-request.dto';
import { RequestStatus } from '../common/enums';

@Injectable()
export class PurchaseRequestsService {
  constructor(
    @InjectRepository(PurchaseRequest)
    private readonly requestsRepo: Repository<PurchaseRequest>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async create(dto: CreatePurchaseRequestDto) {
    const product = await this.productsRepo.findOneBy({ id: dto.productId });
    if (!product) throw new NotFoundException(`Product #${dto.productId} not found`);

    const user = await this.usersRepo.findOneBy({ id: dto.requestedById });
    if (!user) throw new NotFoundException(`User #${dto.requestedById} not found`);

    const request = this.requestsRepo.create({
      product,
      quantity: dto.quantity,
      notes: dto.notes,
      requestedBy: user,
    });

    return this.requestsRepo.save(request);
  }

  findAll() {
    return this.requestsRepo.find({ order: { createdAt: 'DESC' } });
  }

  async updateStatus(id: number, status: RequestStatus) {
    const request = await this.requestsRepo.findOneBy({ id });
    if (!request) throw new NotFoundException(`Purchase request #${id} not found`);

    request.status = status;
    return this.requestsRepo.save(request);
  }
}
