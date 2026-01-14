export interface IAuditLog {
    id: string;
    userId: string;
    action: string;
    resource: string;
    resourceId: string;
    timestamp: Date;
    ipAddress: string;
}
