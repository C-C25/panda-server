import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { CoreEntity } from '../../common/entities/base_entity';
import { Exclude } from 'class-transformer';
import { RegionsEntity } from '../../regions/entities/regions.entity';
import { ProductsEntity } from '../../products/entities/products.entity';

@Entity('users')
export class UsersEntity extends CoreEntity {
  @Column({
    unique: true,
    nullable: false, // 기본 false 이나 명시.
  })
  email!: string;

  @Column({
    unique: true,
    nullable: false,
  })
  nickname!: string;

  @Exclude({
    toPlainOnly: true,
  })
  @Column({
    select: false, // password 공개 여부 X
  })
  password!: string;

  @ManyToOne(() => RegionsEntity, (region) => region.users, {
    nullable: true,
  })
  region!: RegionsEntity | null;

  @OneToMany(() => ProductsEntity, (products) => products.seller)
  products!: ProductsEntity[];

  // TODO auth 완료 후 추가 예정
  // role,
}
