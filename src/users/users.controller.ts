import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AccessTokenGuard } from '../auth/guard/auth.jwt.guard';
import { User } from './decorator/user.decorator';
import type { JwtPayload } from '../auth/const/auth.jwt.payload';
import { RegionUpdateDto } from './dto/update-region.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AccessTokenGuard)
  @Get('/me')
  async getMe(@User() user: JwtPayload) {
    return await this.usersService.getMe(user.sub);
  }

  @UseGuards(AccessTokenGuard)
  @Patch('/me')
  async patchRegions(
    @User('sub') userId: number,
    @Body() dto: RegionUpdateDto,
  ) {
    return this.usersService.saveRegions(userId, dto.regionId);
  }
}
