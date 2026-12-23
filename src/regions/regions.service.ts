import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RegionsEntity } from './entities/regions.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RegionsService {
  constructor(
    @InjectRepository(RegionsEntity)
    private readonly regionsRepo: Repository<RegionsEntity>,
  ) {}

  async findRegionsById(id: number) {
    const region = await this.regionsRepo.findOne({
      where: { id },
    });

    if (!region) {
      throw new NotFoundException('조회하려는 지역아이디 존재하지 않습니다.');
    }

    return region;
  }
}
