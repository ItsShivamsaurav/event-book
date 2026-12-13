import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { Booking } from './models/booking.model.js';
import { Event } from './models/event.model.js';
import { User } from './models/user.model.js';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const useSsl = config.get<string>('DATABASE_SSL') === 'true';

        return {
          dialect: 'postgres',
          host: config.get<string>('DATABASE_HOST', 'localhost'),
          port: config.get<number>('DATABASE_PORT', 5432),
          database: config.get<string>('DATABASE_NAME', 'eventbook'),
          username: config.get<string>('DATABASE_USER', 'postgres'),
          password: config.get<string>('DATABASE_PASSWORD', 'postgres'),
          dialectOptions: useSsl
            ? {
                ssl: {
                  require: true,
                  rejectUnauthorized: false,
                },
              }
            : {},
          models: [User, Event, Booking],
          autoLoadModels: false,
          synchronize: false,
          logging: false,
        };
      },
    }),
  ],
  exports: [SequelizeModule],
})
export class DatabaseModule {}