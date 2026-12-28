import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { AccessTokenGuard } from '../auth/guard/auth.jwt.guard';
import { User } from '../users/decorator/user.decorator';
import { CreateProductDto } from './dto/create-products.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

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
}
