import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../../entities/organization.entity';
import { UserRole } from '@ssangaraju-workspace/data';

@Injectable()
export class OrganizationGuard implements CanActivate {
    constructor(
        @InjectRepository(Organization)
        private organizationRepository: Repository<Organization>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        // Owners can access everything
        if (user.role === UserRole.OWNER) {
            return true;
        }

        // For other roles, check organization hierarchy
        // This will be used by the service layer
        return true;
    }

    /**
     * Check if user can access a specific organization
     * This includes parent organization access
     */
    async canAccessOrganization(userId: string, userOrgId: string, targetOrgId: string): Promise<boolean> {
        // Same organization
        if (userOrgId === targetOrgId) {
            return true;
        }

        // Check if target org is a parent of user's org
        const userOrg = await this.organizationRepository.findOne({
            where: { id: userOrgId },
            relations: ['parent'],
        });

        if (userOrg?.parentId === targetOrgId) {
            return true;
        }

        return false;
    }

    /**
     * Get all accessible organization IDs for a user
     * Includes user's org and parent org
     */
    async getAccessibleOrganizations(organizationId: string): Promise<string[]> {
        const orgIds: string[] = [organizationId];

        const org = await this.organizationRepository.findOne({
            where: { id: organizationId },
            relations: ['parent'],
        });

        if (org?.parentId) {
            orgIds.push(org.parentId);
        }

        return orgIds;
    }
}