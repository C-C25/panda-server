import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProductsEntity } from './entities/products.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto } from './dto/create-products.dto';
import { UsersService } from '../users/users.service';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from './const/products-status.enum';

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

  async update(sellerId: number, productId: number, dto: UpdateProductDto) {
    const product = await this.productRepo.findOne({
      where: { id: productId },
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
      throw new NotFoundException('상품 정보를 찾을 수 없습니다.');
    }

    if (product.seller.id !== sellerId) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    if (product.status === ProductStatus.SOLD) {
      throw new BadRequestException('이미 판매된 상품입니다.');
    }

    if (dto.title) product.title = dto.title;

    if (dto.content) product.content = dto.content;

    if (dto.price !== undefined) product.price = dto.price;

    if (dto.category) product.category = dto.category;

    const saveProduct = await this.productRepo.save(product);

    return saveProduct;
  }

  async removeProduct(sellerId: number, productId: number) {
    const product = await this.productRepo.findOne({
      where: {
        id: productId,
      },
      relations: {
        seller: true,
      },
    });

    if (!product) {
      throw new NotFoundException('상품 정보를 찾을 수 없습니다.');
    }

    if (product.seller.id !== sellerId) {
      throw new ForbiddenException('권한이 없습니다.');
    }

    await this.productRepo.softDelete(productId);
  }
}
