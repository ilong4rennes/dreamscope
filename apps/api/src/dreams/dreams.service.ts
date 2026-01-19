import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDreamDto, UpdateDreamDto, DreamResponseDto } from './dto';

@Injectable()
export class DreamsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<DreamResponseDto[]> {
    const dreams = await this.prisma.dream.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return dreams.map(this.toResponseDto);
  }

  async findOne(id: string, userId: string): Promise<DreamResponseDto> {
    const dream = await this.prisma.dream.findUnique({
      where: { id },
    });

    if (!dream) {
      throw new NotFoundException('Dream not found');
    }

    if (dream.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.toResponseDto(dream);
  }

  async create(dto: CreateDreamDto, userId: string): Promise<DreamResponseDto> {
    const dream = await this.prisma.dream.create({
      data: {
        userId,
        title: dto.title,
        content: dto.content,
        tags: dto.tags ?? undefined,
      },
    });

    return this.toResponseDto(dream);
  }

  async update(id: string, dto: UpdateDreamDto, userId: string): Promise<DreamResponseDto> {
    const dream = await this.prisma.dream.findUnique({
      where: { id },
    });

    if (!dream) {
      throw new NotFoundException('Dream not found');
    }

    if (dream.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updated = await this.prisma.dream.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.content !== undefined && { content: dto.content }),
        ...(dto.tags !== undefined && { tags: dto.tags }),
      },
    });

    return this.toResponseDto(updated);
  }

  async remove(id: string, userId: string): Promise<void> {
    const dream = await this.prisma.dream.findUnique({
      where: { id },
    });

    if (!dream) {
      throw new NotFoundException('Dream not found');
    }

    if (dream.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.dream.delete({
      where: { id },
    });
  }

  private toResponseDto(dream: any): DreamResponseDto {
    return {
      id: dream.id,
      title: dream.title,
      content: dream.content,
      tags: dream.tags as string[] | null,
      createdAt: dream.createdAt,
      updatedAt: dream.updatedAt,
    };
  }
}
