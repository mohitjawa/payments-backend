import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;
  console.log(`🚀 App started in ${process.env.APP_ENV?.toUpperCase()} mode`);
  console.log(`📦 DB Host: ${process.env.DB_HOST}`);
  console.log(`📦 DB Port: ${process.env.DB_PORT}`);
  console.log(`📦 DB User: ${process.env.DB_USER}`);
  console.log(`📦 DB Password: ${process.env.DB_PASSWORD}`);
  console.log(`📦 DB Name: ${process.env.DB_NAME}`);


  await app.listen(port);
}

bootstrap();