import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, Min } from 'class-validator';
import { TaskStatus, TaskCategory } from '@ssangaraju-workspace/data';

export class CreateTaskDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsEnum(TaskStatus)
    @IsOptional()
    status?: TaskStatus;

    @IsEnum(TaskCategory)
    @IsOptional()
    category?: TaskCategory;

    @IsNumber()
    @IsOptional()
    @Min(0)
    order?: number;
}