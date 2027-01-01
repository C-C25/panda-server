import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { AccessTokenGuard } from '../auth/guard/auth.jwt.guard';
import { User } from '../users/decorator/user.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CorePaginationDto } from './dto/pagination-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @UseGuards(AccessTokenGuard)
  @Get()
  async getCursorPagination(
    @User('sub') userId: number,
    @Query() qr: CorePaginationDto,
  ) {
    return this.productsService.cursorPaginate(userId, qr);
  }

  @Get('/:id')
  async getProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findByProductId(id);
  }

  @UseGuards(AccessTokenGuard)
  @Post()
  async postProduct(
    @User('sub') userId: number,
    @Body() dto: CreateProductDto,
  ) {
    return this.productsService.create(userId, dto);
  }

  @UseGuards(AccessTokenGuard)
  @Patch('/:id')
  patchProduct(
    @User('sub') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(userId, id, dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessTokenGuard)
  @Delete('/:id')
  async deleteProduct(
    @User('sub') userId: number,
    @Param('id', ParseIntPipe) productId: number,
  ) {
    return await this.productsService.removeProduct(userId, productId);
  }
}
