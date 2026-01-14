import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from '../entities/task.entity';
import { OrganizationGuard } from '../auth/guards/organization.guard';
import { AuditService } from '../audit/audit.services';
import { UserRole, TaskStatus, TaskCategory } from '@ssangaraju-workspace/data';
import { ForbiddenException } from '@nestjs/common';

describe('TasksService', () => {
    let service: TasksService;

    const mockTaskRepository = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        remove: jest.fn(),
        createQueryBuilder: jest.fn(() => ({
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            orderBy: jest.fn().mockReturnThis(),
            addOrderBy: jest.fn().mockReturnThis(),
            getMany: jest.fn(),
        })),
    };

    const mockOrganizationGuard = {
        getAccessibleOrganizations: jest.fn(),
        canAccessOrganization: jest.fn(),
    };

    const mockAuditService = {
        log: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TasksService,
                {
                    provide: getRepositoryToken(Task),
                    useValue: mockTaskRepository,
                },
                {
                    provide: OrganizationGuard,
                    useValue: mockOrganizationGuard,
                },
                {
                    provide: AuditService,
                    useValue: mockAuditService,
                },
            ],
        }).compile();

        service = module.get<TasksService>(TasksService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a task for admin user', async () => {
            const createTaskDto = {
                title: 'Test Task',
                description: 'Test Description',
                status: TaskStatus.TODO,
                category: TaskCategory.WORK,
            };

            const mockUser = {
                id: 'user-123',
                role: UserRole.ADMIN,
                organizationId: 'org-123',
            } as any;

            const mockTask = {
                id: 'task-123',
                ...createTaskDto,
                organizationId: 'org-123',
                createdById: 'user-123',
            };

            mockTaskRepository.create.mockReturnValue(mockTask);
            mockTaskRepository.save.mockResolvedValue(mockTask);

            const result = await service.create(createTaskDto, mockUser);

            expect(result).toEqual(mockTask);
            expect(mockAuditService.log).toHaveBeenCalledWith(
                'user-123',
                'create',
                'task',
                'task-123',
                undefined
            );
        });

        it('should throw ForbiddenException for viewer role', async () => {
            const createTaskDto = {
                title: 'Test Task',
                status: TaskStatus.TODO,
                category: TaskCategory.WORK,
            };

            const mockUser = {
                id: 'user-123',
                role: UserRole.VIEWER,
                organizationId: 'org-123',
            } as any;

            await expect(service.create(createTaskDto, mockUser)).rejects.toThrow(
                ForbiddenException
            );
        });
    });

    describe('findAll', () => {
        it('should return tasks accessible to user', async () => {
            const mockUser = {
                id: 'user-123',
                role: UserRole.ADMIN,
                organizationId: 'org-123',
            } as any;

            const mockTasks = [
                { id: 'task-1', title: 'Task 1' },
                { id: 'task-2', title: 'Task 2' },
            ];

            mockOrganizationGuard.getAccessibleOrganizations.mockResolvedValue([
                'org-123',
            ]);
            mockTaskRepository.createQueryBuilder().getMany.mockResolvedValue(
                mockTasks
            );

            const result = await service.findAll(mockUser);

            expect(result).toEqual(mockTasks);
            expect(
                mockOrganizationGuard.getAccessibleOrganizations
            ).toHaveBeenCalledWith('org-123');
        });
    });
});