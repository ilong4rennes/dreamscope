import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/jwt.strategy';
import { DreamsService } from './dreams.service';
import { CreateDreamDto, UpdateDreamDto, DreamResponseDto } from './dto';

@Controller('dreams')
@UseGuards(JwtAuthGuard)
export class DreamsController {
  constructor(private readonly dreamsService: DreamsService) {}

  @Get()
  async findAll(@CurrentUser() user: AuthUser): Promise<DreamResponseDto[]> {
    return this.dreamsService.findAll(user.id);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<DreamResponseDto> {
    return this.dreamsService.findOne(id, user.id);
  }

  @Post()
  async create(
    @Body() dto: CreateDreamDto,
    @CurrentUser() user: AuthUser,
  ): Promise<DreamResponseDto> {
    return this.dreamsService.create(dto, user.id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDreamDto,
    @CurrentUser() user: AuthUser,
  ): Promise<DreamResponseDto> {
    return this.dreamsService.update(id, dto, user.id);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    return this.dreamsService.remove(id, user.id);
  }
}
