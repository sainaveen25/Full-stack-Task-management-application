import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { of, throwError } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { AuthService } from '../../services/auth.service';
import { TaskService, Task } from '../../services/task.service';

describe('DashboardComponent', () => {
    let component: DashboardComponent;
    let fixture: ComponentFixture<DashboardComponent>;
    let authService: jest.Mocked<AuthService>;
    let taskService: jest.Mocked<TaskService>;

    const mockUser = {
        id: 'user-123',
        email: 'admin@acme.com',
        firstName: 'Test',
        lastName: 'Admin',
        role: 'admin' as const,
        organizationId: 'org-123',
    };

    const mockTasks: Task[] = [
        {
            id: 'task-1',
            title: 'Task 1',
            description: 'Description 1',
            status: 'todo',
            category: 'work',
            order: 0,
            organizationId: 'org-123',
            createdById: 'user-123',
            createdAt: '2026-01-13T10:00:00Z',
            updatedAt: '2026-01-13T10:00:00Z',
        },
        {
            id: 'task-2',
            title: 'Task 2',
            description: 'Description 2',
            status: 'in_progress',
            category: 'personal',
            order: 1,
            organizationId: 'org-123',
            createdById: 'user-123',
            createdAt: '2026-01-13T10:00:00Z',
            updatedAt: '2026-01-13T10:00:00Z',
        },
    ];

    beforeEach(async () => {
        const authSpy = {
            logout: jest.fn(),
            currentUser$: of(mockUser),
        };
        const taskSpy = {
            getTasks: jest.fn(),
            createTask: jest.fn(),
            updateTask: jest.fn(),
            deleteTask: jest.fn(),
            reorderTasks: jest.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [DashboardComponent, FormsModule, DragDropModule],
            providers: [
                { provide: AuthService, useValue: authSpy },
                { provide: TaskService, useValue: taskSpy },
            ],
        }).compileComponents();

        authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
        taskService = TestBed.inject(TaskService) as jest.Mocked<TaskService>;

        fixture = TestBed.createComponent(DashboardComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Initialization', () => {
        it('should load tasks on init', () => {
            taskService.getTasks.mockReturnValue(of(mockTasks));
            fixture.detectChanges();

            expect(taskService.getTasks).toHaveBeenCalled();
            expect(component.tasks.length).toBe(2);
        });

        it('should set current user from auth service', () => {
            taskService.getTasks.mockReturnValue(of([]));
            fixture.detectChanges();

            expect(component.currentUser).toEqual(mockUser);
        });
    });

    describe('Task Filtering', () => {
        beforeEach(() => {
            taskService.getTasks.mockReturnValue(of(mockTasks));
            fixture.detectChanges();
        });

        it('should filter tasks by status', () => {
            component.statusFilter = 'todo';
            component.applyFilters();

            expect(component.filteredTasks.length).toBe(1);
            expect(component.filteredTasks[0].status).toBe('todo');
        });

        it('should filter tasks by category', () => {
            component.categoryFilter = 'work';
            component.applyFilters();

            expect(component.filteredTasks.length).toBe(1);
            expect(component.filteredTasks[0].category).toBe('work');
        });

        it('should filter tasks by search query', () => {
            component.searchQuery = 'Task 1';
            component.applyFilters();

            expect(component.filteredTasks.length).toBe(1);
            expect(component.filteredTasks[0].title).toContain('Task 1');
        });

        it('should show all tasks when filters are cleared', () => {
            component.statusFilter = 'all';
            component.categoryFilter = 'all';
            component.searchQuery = '';
            component.applyFilters();

            expect(component.filteredTasks.length).toBe(2);
        });
    });

    describe('Task Creation', () => {
        beforeEach(() => {
            taskService.getTasks.mockReturnValue(of(mockTasks));
            fixture.detectChanges();
        });

        it('should open create modal', () => {
            component.openCreateModal();

            expect(component.showModal).toBeTruthy();
            expect(component.isEditMode).toBeFalsy();
            expect(component.newTask.title).toBe('');
        });

        it('should create task successfully', () => {
            const newTask = {
                id: 'task-3',
                title: 'New Task',
                status: 'todo' as const,
                category: 'work' as const,
                order: 2,
                organizationId: 'org-123',
                createdById: 'user-123',
                createdAt: '2026-01-13T10:00:00Z',
                updatedAt: '2026-01-13T10:00:00Z',
            };

            taskService.createTask.mockReturnValue(of(newTask));
            taskService.getTasks.mockReturnValue(of([...mockTasks, newTask]));

            component.newTask = {
                title: 'New Task',
                status: 'todo',
                category: 'work',
            };
            component.createTask();

            expect(taskService.createTask).toHaveBeenCalled();
            expect(component.showModal).toBeFalsy();
        });

        it('should not create task if title is empty', () => {
            component.newTask.title = '';
            component.createTask();

            expect(taskService.createTask).not.toHaveBeenCalled();
        });
    });

    describe('Task Deletion', () => {
        beforeEach(() => {
            taskService.getTasks.mockReturnValue(of(mockTasks));
            fixture.detectChanges();
            jest.spyOn(window, 'confirm').mockReturnValue(true);
        });

        it('should delete task successfully', () => {
            taskService.deleteTask.mockReturnValue(of(undefined));
            taskService.getTasks.mockReturnValue(of([mockTasks[0]]));

            component.deleteTask('task-2');

            expect(taskService.deleteTask).toHaveBeenCalledWith('task-2');
        });

        it('should not delete task if user cancels confirmation', () => {
            (window.confirm as jest.Mock).mockReturnValue(false);

            component.deleteTask('task-1');

            expect(taskService.deleteTask).not.toHaveBeenCalled();
        });
    });

    describe('Permissions', () => {
        it('should allow modifications for admin role', () => {
            component.currentUser = mockUser;
            expect(component.canModifyTasks()).toBeTruthy();
        });

        it('should not allow modifications for viewer role', () => {
            component.currentUser = { ...mockUser, role: 'viewer' };
            expect(component.canModifyTasks()).toBeFalsy();
        });
    });

    describe('Logout', () => {
        it('should call auth service logout', () => {
            component.logout();
            expect(authService.logout).toHaveBeenCalled();
        });
    });
});