import { UserRole } from '@ssangaraju-workspace/data';
import { Action, Resource } from './enums';

type PermissionMatrix = {
    [key in UserRole]: {
        [key in Resource]?: Action[];
    };
};

export const PERMISSIONS: PermissionMatrix = {
    [UserRole.OWNER]: {
        [Resource.TASK]: [Action.CREATE, Action.READ, Action.UPDATE, Action.DELETE],
        [Resource.USER]: [Action.CREATE, Action.READ, Action.UPDATE, Action.DELETE],
        [Resource.AUDIT_LOG]: [Action.READ],
        [Resource.ORGANIZATION]: [Action.READ, Action.UPDATE],
    },
    [UserRole.ADMIN]: {
        [Resource.TASK]: [Action.CREATE, Action.READ, Action.UPDATE, Action.DELETE],
        [Resource.USER]: [Action.READ],
        [Resource.AUDIT_LOG]: [Action.READ],
        [Resource.ORGANIZATION]: [Action.READ],
    },
    [UserRole.USER]: {
        [Resource.TASK]: [Action.CREATE, Action.READ, Action.UPDATE, Action.DELETE],
        [Resource.USER]: [Action.READ],
        [Resource.AUDIT_LOG]: [],
        [Resource.ORGANIZATION]: [Action.READ],
    },
    [UserRole.VIEWER]: {
        [Resource.TASK]: [Action.READ],
        [Resource.USER]: [],
        [Resource.AUDIT_LOG]: [],
        [Resource.ORGANIZATION]: [Action.READ],
    },
};

export function hasPermission(role: UserRole, resource: Resource, action: Action): boolean {
    const rolePermissions = PERMISSIONS[role];
    if (!rolePermissions) return false;

    const resourcePermissions = rolePermissions[resource];
    if (!resourcePermissions) return false;

    return resourcePermissions.includes(action);
}
