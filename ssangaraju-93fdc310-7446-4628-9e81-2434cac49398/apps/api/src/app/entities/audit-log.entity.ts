import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('audit_logs')
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    action: string;

    @Column()
    resource: string;

    @Column()
    resourceId: string;

    @Column({ nullable: true })
    ipAddress?: string;

    @CreateDateColumn()
    timestamp: Date;
}