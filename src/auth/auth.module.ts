import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({ secret: cfg.get('JWT_SECRET') || 'changeme', signOptions: { expiresIn: cfg.get('JWT_EXPIRES') || '1d' } }),
    }),
    TypeOrmModule.forFeature([require('../users/user.entity').User]),
  ],
  controllers: [require('./auth.controller').AuthController],
  providers: [require('./auth.service').AuthService, require('./jwt.strategy').JwtStrategy],
})
export class AuthModule {}
