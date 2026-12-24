import { Column, Entity, ManyToOne } from 'typeorm';
import { CoreEntity } from '../../common/entities/base_entity';
import { ProductStatus } from '../const/products-status.enum';
import { ProductCategory } from '../const/products-category.enum';
import { UsersEntity } from '../../users/entities/users.entity';

@Entity('products')
export class ProductsEntity extends CoreEntity {
  @Column()
  title!: string;

  @Column({
    type: 'text',
  })
  content!: string;

  @Column()
  price!: number;

  @Column({
    type: 'enum',
    enum: ProductCategory,
  })
  category!: ProductCategory;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ON_SALE,
  })
  status!: ProductStatus;

  @ManyToOne(() => UsersEntity, (user) => user.products, {
    nullable: false,
  })
  seller!: UsersEntity;
}
