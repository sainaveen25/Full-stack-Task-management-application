import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { TaskService, Task, CreateTaskDto, UpdateTaskDto } from './task.service';

describe('TaskService', () => {
    let service: TaskService;
    let httpMock: HttpTestingController;

    const mockTask: Task = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        status: 'todo',
        category: 'work',
        order: 0,
        organizationId: 'org-123',
        createdById: 'user-123',
        createdAt: '2026-01-13T10:00:00Z',
        updatedAt: '2026-01-13T10:00:00Z',
    };

    const mockTasks: Task[] = [mockTask];

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [TaskService],
        });

        service = TestBed.inject(TaskService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('getTasks', () => {
        it('should retrieve all tasks', async () => {
            const tasksPromise = firstValueFrom(service.getTasks());

            const req = httpMock.expectOne('http://localhost:3333/api/tasks');
            expect(req.request.method).toBe('GET');
            req.flush(mockTasks);

            const tasks = await tasksPromise;
            expect(tasks).toEqual(mockTasks);
            expect(tasks.length).toBe(1);
        });

        it('should retrieve tasks with filters', async () => {
            const tasksPromise = firstValueFrom(service.getTasks({ status: 'todo', category: 'work' }));

            const req = httpMock.expectOne((request) => {
                return request.url === 'http://localhost:3333/api/tasks' &&
                    request.params.get('status') === 'todo' &&
                    request.params.get('category') === 'work';
            });
            expect(req.request.method).toBe('GET');
            req.flush(mockTasks);

            const tasks = await tasksPromise;
            expect(tasks).toEqual(mockTasks);
        });
    });

    describe('getTask', () => {
        it('should retrieve a single task by id', async () => {
            const taskPromise = firstValueFrom(service.getTask('task-123'));

            const req = httpMock.expectOne('http://localhost:3333/api/tasks/task-123');
            expect(req.request.method).toBe('GET');
            req.flush(mockTask);

            const task = await taskPromise;
            expect(task).toEqual(mockTask);
        });
    });

    describe('createTask', () => {
        it('should create a new task', async () => {
            const createDto: CreateTaskDto = {
                title: 'New Task',
                description: 'New Description',
                status: 'todo',
                category: 'work',
            };

            const taskPromise = firstValueFrom(service.createTask(createDto));

            const req = httpMock.expectOne('http://localhost:3333/api/tasks');
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(createDto);
            req.flush({ ...mockTask, ...createDto });

            const task = await taskPromise;
            expect(task.title).toBe('New Task');
        });
    });

    describe('updateTask', () => {
        it('should update an existing task', async () => {
            const updateDto: UpdateTaskDto = {
                title: 'Updated Task',
                status: 'in_progress',
            };

            const taskPromise = firstValueFrom(service.updateTask('task-123', updateDto));

            const req = httpMock.expectOne('http://localhost:3333/api/tasks/task-123');
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(updateDto);
            req.flush({ ...mockTask, ...updateDto });

            const task = await taskPromise;
            expect(task.title).toBe('Updated Task');
            expect(task.status).toBe('in_progress');
        });
    });

    describe('deleteTask', () => {
        it('should delete a task', async () => {
            const deletePromise = firstValueFrom(service.deleteTask('task-123'));

            const req = httpMock.expectOne('http://localhost:3333/api/tasks/task-123');
            expect(req.request.method).toBe('DELETE');
            req.flush({});

            await deletePromise;
        });
    });

    describe('reorderTasks', () => {
        it('should reorder tasks', async () => {
            const ids = ['task-1', 'task-2', 'task-3'];

            const reorderPromise = firstValueFrom(service.reorderTasks(ids));

            const req = httpMock.expectOne('http://localhost:3333/api/tasks/reorder');
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual({ ids });
            req.flush(mockTasks);

            const tasks = await reorderPromise;
            expect(tasks).toBeDefined();
        });
    });
});
