import { Body, Controller, Get, UseGuards } from '@nestjs/common';
import { RegionsService } from './regions.service';

@Controller('regions')
export class RegionsController {
  constructor(private readonly regionsService: RegionsService) {}

  @Get()
  getRegions(@Body('regionsId') regionsId: number) {
    return this.regionsService.findRegionsById(regionsId);
  }
}
