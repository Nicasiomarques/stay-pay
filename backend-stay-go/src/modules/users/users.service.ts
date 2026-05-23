import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        hotelId: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async findByIdWithStats(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        hotelId: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Get statistics (these will be 0 until bookings/reviews tables are populated)
    const statistics = await this.getUserStatistics(id);

    return {
      ...user,
      statistics,
    };
  }

  async getUserStatistics(userId: number) {
    // Count bookings, reviews, and favorites
    const [bookingsCount, reviewsCount, favoritesCount] = await Promise.all([
      // Count bookings (when booking module is implemented)
      this.prisma.booking.count({ where: { userId } }).catch(() => 0),
      // Count reviews
      this.prisma.review.count({ where: { userId } }).catch(() => 0),
      // Count favorites
      this.prisma.favorite.count({ where: { userId } }).catch(() => 0),
    ]);

    return {
      bookings: bookingsCount,
      reviews: reviewsCount,
      favorites: favoritesCount,
    };
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Prepare update data
    const updateData: any = {};

    if (dto.name !== undefined) {
      updateData.name = dto.name;
    }

    if (dto.phone !== undefined) {
      updateData.phone = dto.phone;
    }

    if (dto.avatar !== undefined) {
      updateData.avatar = dto.avatar;
    }

    if (dto.preferences) {
      // Merge preferences with existing ones
      const currentPreferences = (user.preferences as any) || {};
      updateData.preferences = {
        ...currentPreferences,
        ...dto.preferences,
      };
    }

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async deleteAccount(id: number): Promise<{ success: boolean }> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Delete user (cascade will handle related records)
    await this.prisma.user.delete({
      where: { id },
    });

    return { success: true };
  }

  async uploadAvatar(
    userId: number,
    avatarBase64: string,
  ): Promise<{ avatar: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Update user avatar with base64 string
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarBase64 },
    });

    return { avatar: avatarBase64 };
  }

  async create(dto: any) {
    // Check if user already exists
    const existingUser = await this.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email já está registrado');
    }

    const hashedPassword = await import('bcrypt').then(bcrypt =>
      bcrypt.hash(dto.password, 10),
    );

    const DEFAULT_PREFERENCES = {
      language: 'pt',
      currency: 'AOA',
      notifications: true,
    };

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        avatar: dto.avatar,
        role: dto.role || 'USER',
        hotelId: dto.hotelId,
        preferences: DEFAULT_PREFERENCES,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        hotelId: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return import('bcrypt').then(bcrypt => bcrypt.compare(plainPassword, hashedPassword));
  }
}
