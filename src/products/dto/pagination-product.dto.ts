import { IsIn, IsNumber, IsOptional } from 'class-validator';

export class CorePaginationDto {
  @IsNumber()
  @IsOptional()
  where__id__more_than?: number;

  @IsNumber()
  @IsOptional()
  where__id__less_than?: number;

  @IsIn(['ASC', 'DESC'])
  @IsOptional()
  order__id?: 'ASC' | 'DESC' = 'DESC';

  @IsNumber()
  @IsOptional()
  take?: number;
}
