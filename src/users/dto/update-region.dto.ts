import { IsInt } from 'class-validator';

export class RegionUpdateDto {
  @IsInt()
  regionId!: number;
}
