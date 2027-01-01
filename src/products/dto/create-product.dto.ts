import { IsEnum, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ProductCategory } from '../const/products-category.enum';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @Min(0)
  @IsInt()
  price!: number;

  @IsEnum(ProductCategory)
  category!: ProductCategory;
}
