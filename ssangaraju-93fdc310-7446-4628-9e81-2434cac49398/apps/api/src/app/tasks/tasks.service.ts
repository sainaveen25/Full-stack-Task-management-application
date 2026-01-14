import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { CreateTaskDto, UpdateTaskDto, QueryTaskDto } from './dto';
import { UserRole } from '@ssangaraju-workspace/data';
import { OrganizationGuard } from '../auth/guards/organization.guard';
import { AuditService } from '../audit/audit.services';

@Injectable()
export class TasksService {
    constructor(
        @InjectRepository(Task)
        private taskRepository: Repository<Task>,
        private organizationGuard: OrganizationGuard,
        private auditService: AuditService,
    ) { }

    async create(createTaskDto: CreateTaskDto, user: User, ipAddress?: string): Promise<Task> {
        // Verify user has permission to create tasks
        if (user.role === UserRole.VIEWER) {
            throw new ForbiddenException('Viewers cannot create tasks');
        }

        const task = this.taskRepository.create({
            ...createTaskDto,
            organizationId: user.organizationId,
            createdById: user.id,
            order: createTaskDto.order ?? 0,
        });

        const savedTask = await this.taskRepository.save(task);

        // Log audit
        await this.auditService.log(
            user.id,
            'create',
            'task',
            savedTask.id,
            ipAddress
        );

        return savedTask;
    }

    async findAll(user: User, query?: QueryTaskDto): Promise<Task[]> {
        // Get accessible organization IDs
        const orgIds = await this.organizationGuard.getAccessibleOrganizations(
            user.organizationId
        );

        const queryBuilder = this.taskRepository
            .createQueryBuilder('task')
            .leftJoinAndSelect('task.createdBy', 'createdBy')
            .leftJoinAndSelect('task.organization', 'organization')
            .where('task.organizationId IN (:...orgIds)', { orgIds })
            .orderBy('task.order', 'ASC')
            .addOrderBy('task.createdAt', 'DESC');

        // Apply filters
        if (query?.status) {
            queryBuilder.andWhere('task.status = :status', { status: query.status });
        }

        if (query?.category) {
            queryBuilder.andWhere('task.category = :category', { category: query.category });
        }

        if (query?.search) {
            queryBuilder.andWhere(
                '(task.title LIKE :search OR task.description LIKE :search)',
                { search: `%${query.search}%` }
            );
        }

        return queryBuilder.getMany();
    }

    async findOne(id: string, user: User): Promise<Task> {
        const task = await this.taskRepository.findOne({
            where: { id },
            relations: ['createdBy', 'organization'],
        });

        if (!task) {
            throw new NotFoundException(`Task with ID ${id} not found`);
        }

        // Check access
        await this.checkAccess(task, user);

        return task;
    }

    async update(
        id: string,
        updateTaskDto: UpdateTaskDto,
        user: User,
        ipAddress?: string,
    ): Promise<Task> {
        const task = await this.findOne(id, user);

        // Check permissions
        if (user.role === UserRole.VIEWER) {
            throw new ForbiddenException('Viewers cannot update tasks');
        }

        // Admins can only update tasks in their organization
        if (user.role === UserRole.ADMIN && task.organizationId !== user.organizationId) {
            throw new ForbiddenException('You can only update tasks in your organization');
        }

        Object.assign(task, updateTaskDto);
        const updatedTask = await this.taskRepository.save(task);

        // Log audit
        await this.auditService.log(
            user.id,
            'update',
            'task',
            task.id,
            ipAddress
        );

        return updatedTask;
    }

    async remove(id: string, user: User, ipAddress?: string): Promise<void> {
        const task = await this.findOne(id, user);

        // Check permissions
        if (user.role === UserRole.VIEWER) {
            throw new ForbiddenException('Viewers cannot delete tasks');
        }

        // Admins can only delete tasks in their organization
        if (user.role === UserRole.ADMIN && task.organizationId !== user.organizationId) {
            throw new ForbiddenException('You can only delete tasks in your organization');
        }

        await this.taskRepository.remove(task);

        // Log audit
        await this.auditService.log(
            user.id,
            'delete',
            'task',
            id,
            ipAddress
        );
    }

    async updateOrder(ids: string[], user: User, ipAddress?: string): Promise<Task[]> {
        if (user.role === UserRole.VIEWER) {
            throw new ForbiddenException('Viewers cannot reorder tasks');
        }

        const tasks = await this.taskRepository.find({
            where: { id: In(ids) },
        });

        if (tasks.length !== ids.length) {
            throw new BadRequestException('Some task IDs are invalid');
        }

        // Check access to all tasks
        for (const task of tasks) {
            await this.checkAccess(task, user);
        }

        // Update order
        const updatedTasks: Task[] = [];
        for (let i = 0; i < ids.length; i++) {
            const task = tasks.find((t) => t.id === ids[i]);
            if (task) {
                task.order = i;
                updatedTasks.push(await this.taskRepository.save(task));
            }
        }

        // Log audit
        await this.auditService.log(
            user.id,
            'reorder',
            'task',
            'multiple',
            ipAddress
        );

        return updatedTasks;
    }

    private async checkAccess(task: Task, user: User): Promise<void> {
        // Owners can access everything
        if (user.role === UserRole.OWNER) {
            return;
        }

        // Check if user can access task's organization
        const canAccess = await this.organizationGuard.canAccessOrganization(
            user.id,
            user.organizationId,
            task.organizationId
        );

        if (!canAccess) {
            throw new ForbiddenException('You do not have access to this task');
        }
    }
}