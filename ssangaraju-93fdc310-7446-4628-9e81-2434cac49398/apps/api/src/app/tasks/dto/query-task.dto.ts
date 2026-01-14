import { IsOptional, IsEnum, IsString } from 'class-validator';
import { TaskStatus, TaskCategory } from '@ssangaraju-workspace/data';

export class QueryTaskDto {
    @IsOptional()
    @IsEnum(TaskStatus)
    status?: TaskStatus;

    @IsOptional()
    @IsEnum(TaskCategory)
    category?: TaskCategory;

    @IsOptional()
    @IsString()
    search?: string;
}