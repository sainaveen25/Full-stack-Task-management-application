import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { AuthService, User } from '../../services/auth.service';
import { TaskService, Task, CreateTaskDto, UpdateTaskDto } from '../../services/task.service';
import { FilterPipe } from '../../pipes/filter.pipe';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, DragDropModule, FilterPipe],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
    currentUser: User | null = null;
    tasks: Task[] = [];
    filteredTasks: Task[] = [];
    loading = false;

    // Filters
    statusFilter: string = 'all';
    categoryFilter: string = 'all';
    searchQuery: string = '';

    // Modal state
    showModal = false;
    isEditMode = false;
    currentTask: Partial<Task> = {};

    // New task form
    newTask: CreateTaskDto = {
        title: '',
        description: '',
        status: 'todo',
        category: 'work'
    };

    constructor(
        private authService: AuthService,
        private taskService: TaskService
    ) { }

    ngOnInit(): void {
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });
        this.loadTasks();
    }

    loadTasks(): void {
        this.loading = true;
        this.taskService.getTasks().subscribe({
            next: (tasks) => {
                this.tasks = tasks;
                this.applyFilters();
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading tasks:', err);
                this.loading = false;
            }
        });
    }

    applyFilters(): void {
        this.filteredTasks = this.tasks.filter(task => {
            const matchesStatus = this.statusFilter === 'all' || task.status === this.statusFilter;
            const matchesCategory = this.categoryFilter === 'all' || task.category === this.categoryFilter;
            const matchesSearch = !this.searchQuery ||
                task.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                task.description?.toLowerCase().includes(this.searchQuery.toLowerCase());

            return matchesStatus && matchesCategory && matchesSearch;
        });
    }

    onFilterChange(): void {
        this.applyFilters();
    }

    openCreateModal(): void {
        this.isEditMode = false;
        this.newTask = {
            title: '',
            description: '',
            status: 'todo',
            category: 'work'
        };
        this.showModal = true;
    }

    openEditModal(task: Task): void {
        this.isEditMode = true;
        this.currentTask = { ...task };
        this.showModal = true;
    }

    closeModal(): void {
        this.showModal = false;
        this.currentTask = {};
    }

    createTask(): void {
        if (!this.newTask.title) return;

        this.taskService.createTask(this.newTask).subscribe({
            next: () => {
                this.loadTasks();
                this.closeModal();
            },
            error: (err) => {
                console.error('Error creating task:', err);
                alert(err.error?.message || 'Failed to create task');
            }
        });
    }

    updateTask(): void {
        if (!this.currentTask.id) return;

        const updateDto: UpdateTaskDto = {
            title: this.currentTask.title,
            description: this.currentTask.description,
            status: this.currentTask.status,
            category: this.currentTask.category
        };

        this.taskService.updateTask(this.currentTask.id, updateDto).subscribe({
            next: () => {
                this.loadTasks();
                this.closeModal();
            },
            error: (err) => {
                console.error('Error updating task:', err);
                alert(err.error?.message || 'Failed to update task');
            }
        });
    }

    deleteTask(id: string): void {
        if (!confirm('Are you sure you want to delete this task?')) return;

        this.taskService.deleteTask(id).subscribe({
            next: () => {
                this.loadTasks();
            },
            error: (err) => {
                console.error('Error deleting task:', err);
                alert(err.error?.message || 'Failed to delete task');
            }
        });
    }

    drop(event: CdkDragDrop<Task[]>): void {
        if (event.previousIndex === event.currentIndex) return;

        moveItemInArray(this.filteredTasks, event.previousIndex, event.currentIndex);

        const ids = this.filteredTasks.map(task => task.id);
        this.taskService.reorderTasks(ids).subscribe({
            next: () => {
                this.loadTasks();
            },
            error: (err) => {
                console.error('Error reordering tasks:', err);
                this.loadTasks(); // Reload to revert
            }
        });
    }

    changeTaskStatus(task: Task, newStatus: 'todo' | 'in_progress' | 'done'): void {
        this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
            next: () => {
                this.loadTasks();
            },
            error: (err) => {
                console.error('Error updating task status:', err);
            }
        });
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'todo': return 'bg-gray-100 text-gray-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            case 'done': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    }

    getCategoryIcon(category: string): string {
        return category === 'work' ? '💼' : '🏠';
    }

    canModifyTasks(): boolean {
        return this.currentUser?.role !== 'viewer';
    }

    logout(): void {
        this.authService.logout();
    }
}