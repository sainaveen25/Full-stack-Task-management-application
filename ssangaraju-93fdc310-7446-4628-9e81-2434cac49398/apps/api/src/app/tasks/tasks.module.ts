import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { Task } from '../entities/task.entity';
import { Organization } from '../entities/organization.entity';
import { OrganizationGuard } from '../auth/guards/organization.guard';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Task, Organization]),
        AuditModule,
    ],
    controllers: [TasksController],
    providers: [TasksService, OrganizationGuard],
    exports: [TasksService],
})
export class TasksModule { }
