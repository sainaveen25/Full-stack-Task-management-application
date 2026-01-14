import { hasPermission, PERMISSIONS } from './permissions.config';
import { UserRole } from '@ssangaraju-workspace/data';
import { Action, Resource } from './enums';

describe('RBAC Permissions', () => {
    describe('Owner Role', () => {
        it('should have full access to all resources', () => {
            expect(hasPermission(UserRole.OWNER, Resource.TASK, Action.CREATE)).toBe(true);
            expect(hasPermission(UserRole.OWNER, Resource.TASK, Action.READ)).toBe(true);
            expect(hasPermission(UserRole.OWNER, Resource.TASK, Action.UPDATE)).toBe(true);
            expect(hasPermission(UserRole.OWNER, Resource.TASK, Action.DELETE)).toBe(true);
            expect(hasPermission(UserRole.OWNER, Resource.USER, Action.CREATE)).toBe(true);
            expect(hasPermission(UserRole.OWNER, Resource.AUDIT_LOG, Action.READ)).toBe(true);
        });
    });

    describe('Admin Role', () => {
        it('should have full access to tasks', () => {
            expect(hasPermission(UserRole.ADMIN, Resource.TASK, Action.CREATE)).toBe(true);
            expect(hasPermission(UserRole.ADMIN, Resource.TASK, Action.READ)).toBe(true);
            expect(hasPermission(UserRole.ADMIN, Resource.TASK, Action.UPDATE)).toBe(true);
            expect(hasPermission(UserRole.ADMIN, Resource.TASK, Action.DELETE)).toBe(true);
        });

        it('should only have read access to users', () => {
            expect(hasPermission(UserRole.ADMIN, Resource.USER, Action.READ)).toBe(true);
            expect(hasPermission(UserRole.ADMIN, Resource.USER, Action.CREATE)).toBe(false);
            expect(hasPermission(UserRole.ADMIN, Resource.USER, Action.UPDATE)).toBe(false);
            expect(hasPermission(UserRole.ADMIN, Resource.USER, Action.DELETE)).toBe(false);
        });

        it('should have read access to audit logs', () => {
            expect(hasPermission(UserRole.ADMIN, Resource.AUDIT_LOG, Action.READ)).toBe(true);
        });
    });

    describe('Viewer Role', () => {
        it('should only have read access to tasks', () => {
            expect(hasPermission(UserRole.VIEWER, Resource.TASK, Action.READ)).toBe(true);
            expect(hasPermission(UserRole.VIEWER, Resource.TASK, Action.CREATE)).toBe(false);
            expect(hasPermission(UserRole.VIEWER, Resource.TASK, Action.UPDATE)).toBe(false);
            expect(hasPermission(UserRole.VIEWER, Resource.TASK, Action.DELETE)).toBe(false);
        });

        it('should not have access to users', () => {
            expect(hasPermission(UserRole.VIEWER, Resource.USER, Action.READ)).toBe(false);
            expect(hasPermission(UserRole.VIEWER, Resource.USER, Action.CREATE)).toBe(false);
        });

        it('should not have access to audit logs', () => {
            expect(hasPermission(UserRole.VIEWER, Resource.AUDIT_LOG, Action.READ)).toBe(false);
        });
    });

    describe('Permission Matrix Structure', () => {
        it('should have permissions defined for all roles', () => {
            expect(PERMISSIONS[UserRole.OWNER]).toBeDefined();
            expect(PERMISSIONS[UserRole.ADMIN]).toBeDefined();
            expect(PERMISSIONS[UserRole.VIEWER]).toBeDefined();
        });

        it('should have permissions for all resources', () => {
            Object.values(UserRole).forEach(role => {
                expect(PERMISSIONS[role][Resource.TASK]).toBeDefined();
                expect(PERMISSIONS[role][Resource.USER]).toBeDefined();
                expect(PERMISSIONS[role][Resource.AUDIT_LOG]).toBeDefined();
                expect(PERMISSIONS[role][Resource.ORGANIZATION]).toBeDefined();
            });
        });
    });
});