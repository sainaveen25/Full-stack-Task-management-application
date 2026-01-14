export enum UserRole {
    ADMIN = 'ADMIN',
    USER = 'USER',
    VIEWER = 'VIEWER',
    OWNER = 'OWNER'
}

export interface IUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
}