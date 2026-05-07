import { Module } from '@nestjs/common';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ServicesModule } from './services/services.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { WalletModule } from './wallet/wallet.module';
import { CollectionsModule } from './collections/collections.module';
import { CatalogModule } from './catalog/catalog.module';
import { BookingsModule } from './bookings/bookings.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    FirebaseModule,
    AuthModule,
    UsersModule,
    ServicesModule,
    RecommendationsModule,
    WalletModule,
    CollectionsModule,
    CatalogModule,
    BookingsModule,
    EventsModule,
  ],
})
export class AppModule {}
