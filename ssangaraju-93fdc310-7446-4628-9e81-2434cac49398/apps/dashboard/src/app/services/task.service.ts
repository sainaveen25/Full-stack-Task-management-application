import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: 'todo' | 'in_progress' | 'done';
    category: 'work' | 'personal';
    order: number;
    organizationId: string;
    createdById: string;
    createdAt: string;
    updatedAt: string;
    createdBy?: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
    };
    organization?: {
        id: string;
        name: string;
    };
}

export interface CreateTaskDto {
    title: string;
    description?: string;
    status?: 'todo' | 'in_progress' | 'done';
    category?: 'work' | 'personal';
    order?: number;
}

export interface UpdateTaskDto {
    title?: string;
    description?: string;
    status?: 'todo' | 'in_progress' | 'done';
    category?: 'work' | 'personal';
    order?: number;
}

export interface TaskFilters {
    status?: string;
    category?: string;
    search?: string;
}

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    private apiUrl = 'http://localhost:3333/api/tasks';

    constructor(private http: HttpClient) {
        console.log('TaskService initialized');
    }

    getTasks(filters?: TaskFilters): Observable<Task[]> {
        let params = new HttpParams();

        if (filters?.status) {
            params = params.set('status', filters.status);
        }
        if (filters?.category) {
            params = params.set('category', filters.category);
        }
        if (filters?.search) {
            params = params.set('search', filters.search);
        }

        return this.http.get<Task[]>(this.apiUrl, { params });
    }

    getTask(id: string): Observable<Task> {
        return this.http.get<Task>(`${this.apiUrl}/${id}`);
    }

    createTask(task: CreateTaskDto): Observable<Task> {
        console.log('Creating task:', task);
        return this.http.post<Task>(this.apiUrl, task).pipe(
            tap({
                next: (response) => console.log('Task Created:', response),
                error: (error) => console.error('Error creating task:', error)
            })
        );
    }



    updateTask(id: string, task: UpdateTaskDto): Observable<Task> {
        return this.http.put<Task>(`${this.apiUrl}/${id}`, task);
    }

    deleteTask(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    reorderTasks(ids: string[]): Observable<Task[]> {
        return this.http.post<Task[]>(`${this.apiUrl}/reorder`, { ids });
    }
}