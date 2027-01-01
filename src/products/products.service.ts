import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProductsEntity } from './entities/products.entity';
import { FindOptionsWhere, LessThan, MoreThan, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UsersService } from '../users/users.service';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from './const/products-status.enum';
import { CorePaginationDto } from './dto/pagination-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductsEntity)
    private readonly productRepo: Repository<ProductsEntity>,
    private readonly userService: UsersService,
  ) {}

  async cursorPaginate(userId: number, dto: CorePaginationDto) {
    const where: FindOptionsWhere<ProductsEntity> = {};

    const user = await this.userService.findUserById(userId);

    if (!user) {
      throw new UnauthorizedException('사용자를 찾읋수 없습니다.');
    }

    if (!user.region) {
      throw new BadRequestException('사용자의 동네를 설정해 주세요.');
    }

    where.seller = { region: { id: user.region.id } };

    if (dto.where__id__less_than) {
      where.id = LessThan(dto.where__id__less_than);
    } else if (dto.where__id__more_than) {
      where.id = MoreThan(dto.where__id__more_than);
    }

    const products = await this.productRepo.find({
      where,
      order: {
        id: dto.order__id,
      },
      take: dto.take,
    });

    const lastItem =
      products.length > 0 && products.length === dto.take
        ? products[products.length - 1]
        : null;
    const nextUrl = lastItem && new URL(`http://localhost:3000/products`);

    if (nextUrl) {
      for (const key of Object.keys(dto)) {
        if (dto[key]) {
          if (
            key !== 'where__id__more_than' &&
            key !== 'where__id__less_than'
          ) {
            nextUrl.searchParams.append(key, dto[key]);
          }
        }
      }

      let key: 'where__id__less_than' | 'where__id__more_than';

      if (dto.order__id === 'DESC') {
        key = 'where__id__less_than';
      } else {
        key = 'where__id__more_than';
      }

      nextUrl.searchParams.append(key, lastItem.id.toString());
    }

    return {
      data: products,
      cursor: {
        after: lastItem?.id ?? null,
      },
      count: products.length,
      next: nextUrl?.toString() ?? null,
    };
  }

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
