import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditLog)
        private auditLogRepository: Repository<AuditLog>,
    ) { }

    async log(
        userId: string,
        action: string,
        resource: string,
        resourceId: string,
        ipAddress?: string,
    ): Promise<void> {
        const log = this.auditLogRepository.create({
            userId,
            action,
            resource,
            resourceId,
            ipAddress,
        });

        await this.auditLogRepository.save(log);

        // Also log to console for development
        console.log(
            `[AUDIT] User ${userId} performed ${action} on ${resource}:${resourceId}`
        );
    }

    async getLogs(filters?: { userId?: string; resource?: string; limit?: number }) {
        const query = this.auditLogRepository
            .createQueryBuilder('audit')
            .leftJoinAndSelect('audit.user', 'user')
            .orderBy('audit.timestamp', 'DESC');

        if (filters?.userId) {
            query.andWhere('audit.userId = :userId', { userId: filters.userId });
        }

        if (filters?.resource) {
            query.andWhere('audit.resource = :resource', { resource: filters.resource });
        }

        if (filters?.limit) {
            query.take(filters.limit);
        } else {
            query.take(100); // Default limit
        }

        return query.getMany();
    }
}