import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrdersModule } from './orders/orders.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';
import { SellerRequestsModule } from './seller-requests/seller-requests.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'), 
        autoLoadModels: true,
        synchronize: true,
        logging: false,
        dialectOptions: {
          ssl: false,
        },
      }),
    }),

    UsersModule,
    ProductsModule,
    OrdersModule,
    SellerRequestsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
