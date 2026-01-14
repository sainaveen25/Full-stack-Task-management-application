import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig } from './config/database.config';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { SeedModule } from './seed/seed.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: 'apps/api/.env',
        }),
        TypeOrmModule.forRoot(databaseConfig),
        AuthModule,
        TasksModule,
        AuditModule,
        SeedModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }