import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { RolesGuard } from 'src/common/guards/role.guard';// miss
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'; // miss
import { Users } from 'src/users/users.model';

import { SellerRequests } from './seller-requests.model';
import { SellerRequestsController } from './seller-request.controller';
import { SellerRequestsService } from './seller-requests.service';

@Module({
  imports: [
    SequelizeModule.forFeature([SellerRequests, Users]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [SellerRequestsController],
  providers: [SellerRequestsService, JwtAuthGuard, RolesGuard],
  exports: [SequelizeModule, SellerRequestsService],
})
export class SellerRequestsModule {}