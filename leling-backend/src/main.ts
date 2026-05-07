import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { FIRESTORE } from './firebase/firestore.token';
import type { FirestoreClient } from './firebase/firestore.token';
import { seedIfEmpty } from './firebase/seed';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  const db = app.get<FirestoreClient>(FIRESTORE);
  try {
    await seedIfEmpty(db);
  } catch (err) {
    new Logger('Bootstrap').warn(
      `Seed skipped: ${(err as Error).message}. Continuing — endpoints will work once Firestore is reachable.`,
    );
  }

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  const using = process.env.FIRESTORE_EMULATOR_HOST
    ? `emulator @ ${process.env.FIRESTORE_EMULATOR_HOST}`
    : 'live Firestore';
  // eslint-disable-next-line no-console
  console.log(`樂齡生活後端已啟動： http://localhost:${port}/api  (${using})`);
}
bootstrap();
