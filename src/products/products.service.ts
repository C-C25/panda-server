import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProductsEntity } from './entities/products.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto } from './dto/create-products.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductsEntity)
    private readonly productRepo: Repository<ProductsEntity>,
    private readonly userService: UsersService,
  ) {}

  async findByProductId(id: number) {
    const product = await this.productRepo.findOne({
      where: {
        id,
      },
      relations: {
        seller: true,
      },
      select: {
        id: true,
        title: true,
        content: true,
        price: true,
        status: true,
        category: true,
        seller: {
          id: true,
          nickname: true,
        },
      },
    });

    if (!product) {
      throw new NotFoundException('존재하지 않는 상품입니다.');
    }

    return product;
  }

  async create(sellerId: number, dto: CreateProductDto) {
    const user = await this.userService.findUserById(sellerId);

    if (!user) {
      throw new UnauthorizedException('판매자를 확인할 수 없습니다.');
    }

    const newProduct = this.productRepo.create({
      ...dto,
      seller: {
        id: user.id,
      },
    });

    const saveProduct = await this.productRepo.save(newProduct);

    return saveProduct;
  }
}
