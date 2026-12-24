import { Column, Entity, OneToMany } from 'typeorm';
import { CoreEntity } from '../../common/entities/base_entity';
import { UsersEntity } from '../../users/entities/users.entity';

@Entity('regions')
export class RegionsEntity extends CoreEntity {
  @Column({
    unique: true,
    nullable: false,
  })
  code!: string;

  @Column()
  fullName!: string;

  @OneToMany(() => UsersEntity, (user) => user.region?.fullName)
  users!: UsersEntity[];
}
