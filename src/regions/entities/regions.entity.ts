import { Column, Entity, OneToMany } from 'typeorm';
import { CoreEntity } from '../../common/entities/base_entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('regions')
export class RegionsEntity extends CoreEntity {
  @Column({
    unique: true,
    nullable: false,
  })
  code!: string;

  @Column()
  fullName!: string;

  @OneToMany(() => UserEntity, (user) => user.region?.fullName)
  users!: UserEntity[];
}
