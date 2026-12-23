import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { SlonikModule } from 'nestjs-slonik';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UserModule } from '@modules/user/user.module';
import { WalletModule } from '@modules/wallet/wallet.module';
import { RequestContextModule } from 'nestjs-request-context';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ContextInterceptor } from './libs/application/context/ContextInterceptor';
import { ExceptionInterceptor } from '@libs/application/interceptors/exception.interceptor';
import { postgresConnectionUri } from './configs/database.config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

/*
 Global Token `@nestjs/core` định nghĩa:
 + APP_INTERCEPTOR: chạy logic trước/sau controller hoặc resolver.
 + APP_PIPE: chuyển đổi và kiểm tra dữ liệu đầu vào.
 + APP_GUARD: quyết định request có được phép đi tiếp hay không.
 + APP_FILTER: bắt và định dạng exception trả về client.

 `useClass` chỉ class để Nest tạo instance. `implements NestInterceptor`
 kiểm tra kiểu; dùng `APP_INTERCEPTOR` mới đăng ký class làm global interceptor.
 */
const interceptors = [
  {
    provide: APP_INTERCEPTOR,
    useClass: ContextInterceptor,
  },
  {
    provide: APP_INTERCEPTOR,
    useClass: ExceptionInterceptor,
  },
];

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    RequestContextModule,
    SlonikModule.forRoot({
      connectionUri: postgresConnectionUri,
    }),
    CqrsModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),

    // Modules
    UserModule,
    WalletModule,
  ],
  controllers: [],
  // Đăng ký ở root module khiến hai interceptor áp dụng toàn app.
  providers: [...interceptors],
})
export class AppModule {}
