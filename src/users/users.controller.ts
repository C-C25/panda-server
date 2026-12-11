import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AccessTokenGuard } from '../auth/guard/auth.jwt.guard';
import { User } from './decorator/user.decorator';
import type { JwtPayload } from '../auth/const/auth.jwt.payload';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AccessTokenGuard)
  @Get('/me')
  async getMe(@User() user: JwtPayload) {
    return await this.usersService.getMe(user.sub);
  }
}
