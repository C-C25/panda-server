import { Module } from '@nestjs/common';
import { RegionsService } from './regions.service';
import { RegionsController } from './regions.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegionsEntity } from './entities/regions.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RegionsEntity])],
  exports: [RegionsService],
  controllers: [RegionsController],
  providers: [RegionsService],
})
export class RegionsModule {}
