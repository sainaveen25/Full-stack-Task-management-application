import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User, Organization, Task, AuditLog } from '../entities';

export const databaseConfig: TypeOrmModuleOptions = {
    type: 'sqlite',
    database: process.env.DATABASE_NAME || 'database.sqlite',
    entities: [User, Organization, Task, AuditLog],
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.NODE_ENV === 'development',
};