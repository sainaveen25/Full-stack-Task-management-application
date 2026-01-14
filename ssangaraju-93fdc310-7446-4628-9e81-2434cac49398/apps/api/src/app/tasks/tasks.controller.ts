import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { Request } from 'express';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, QueryTaskDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorator/current-user.decorator';
import { User } from '../entities/user.entity';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    async create(
        @Body() createTaskDto: CreateTaskDto,
        @CurrentUser() user: User,
        @Req() req: Request,
    ) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.tasksService.create(createTaskDto, user, ipAddress);
    }

    @Get()
    async findAll(
        @CurrentUser() user: User,
        @Query() query: QueryTaskDto,
    ) {
        return this.tasksService.findAll(user, query);
    }

    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @CurrentUser() user: User,
    ) {
        return this.tasksService.findOne(id, user);
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
        @CurrentUser() user: User,
        @Req() req: Request,
    ) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.tasksService.update(id, updateTaskDto, user, ipAddress);
    }

    @Delete(':id')
    async remove(
        @Param('id') id: string,
        @CurrentUser() user: User,
        @Req() req: Request,
    ) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        await this.tasksService.remove(id, user, ipAddress);
        return { message: 'Task deleted successfully' };
    }

    @Post('reorder')
    async reorder(
        @Body('ids') ids: string[],
        @CurrentUser() user: User,
        @Req() req: Request,
    ) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.tasksService.updateOrder(ids, user, ipAddress);
    }
}