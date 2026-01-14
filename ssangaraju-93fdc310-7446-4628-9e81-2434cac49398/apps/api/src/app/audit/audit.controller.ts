import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.services';
import { Roles } from '../auth/decorator/roles.decorator';
import { UserRole } from '@ssangaraju-workspace/data';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN)
export class AuditController {
    constructor(private auditService: AuditService) { }

    @Get()
    async getAuditLogs(
        @Query('userId') userId?: string,
        @Query('resource') resource?: string,
        @Query('limit') limit?: string,
    ) {
        return this.auditService.getLogs({
            userId,
            resource,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }
}