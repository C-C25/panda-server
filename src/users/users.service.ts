import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersEntity } from './entities/users.entity';
import { Repository } from 'typeorm';
import { NOT_USER_ERROR_MESSAGE } from '../common/const/auth-messages';
import { RegionsService } from '../regions/regions.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UsersEntity)
    private readonly userRepo: Repository<UsersEntity>,
    private readonly regionsService: RegionsService,
  ) {}

  async saveRegions(userId: number, regionsId: number) {
    const user = await this.findUserById(userId);

    if (!user) {
      throw new UnauthorizedException('사용자를 찾지 못했습니다.');
    }

    const region = await this.regionsService.findRegionsById(regionsId);

    user.region = region;

    const result = await this.userRepo.save(user);

    return {
      id: result.id,
      email: result.email,
      nickname: result.nickname,
      createdAt: result.createdAt,
      region: result.region
        ? { id: result.region.id, fullName: result.region.fullName }
        : null,
    };
  }

  async findUserById(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { region: true },
    });

    return user;
  }

  async getMe(id: number) {
    const user = await this.findUserById(id);

    if (!user) {
      // 토큰은 유효하지만 사용자가 없음(탈퇴 등) -> 인증 주체가 없으므로 404가 아닌 401
      throw new UnauthorizedException(NOT_USER_ERROR_MESSAGE);
    }

    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      createdAt: user.createdAt,
      region: user.region
        ? { id: user.region.id, fullName: user.region.fullName }
        : null,
    };
  }

  async createUser(user: Pick<UsersEntity, 'email' | 'password' | 'nickname'>) {
    const existsByEmail = await this.userRepo.exists({
      where: { email: user.email },
    });

    if (existsByEmail) {
      throw new ConflictException('이미 사용중인 이메일 입니다.');
    }

    const existsByNickname = await this.userRepo.exists({
      where: { nickname: user.nickname },
    });

    if (existsByNickname) {
      throw new ConflictException('이미 사용중인 닉네임 입니다.');
    }

    const newUser = this.userRepo.create({
      email: user.email,
      nickname: user.nickname,
      password: user.password,
    });

    const saveUser = await this.userRepo.save(newUser);

    return saveUser;
  }

  async findByEmail(email: string) {
    return await this.userRepo.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });
  }
}
