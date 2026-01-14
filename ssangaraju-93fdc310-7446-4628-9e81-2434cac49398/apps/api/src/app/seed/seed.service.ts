import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { UserRole } from '@ssangaraju-workspace/data';

@Injectable()
export class SeedService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Organization)
        private organizationRepository: Repository<Organization>,
    ) { }

    async seed() {
        // Check if already seeded
        const userCount = await this.userRepository.count();
        if (userCount > 0) {
            console.log('Database already seeded');
            return;
        }

        console.log('Seeding database...');

        // Create parent organization
        const parentOrg = this.organizationRepository.create({
            name: 'Acme Corporation',
        });
        await this.organizationRepository.save(parentOrg);

        // Create child organization
        const childOrg = this.organizationRepository.create({
            name: 'Engineering Department',
            parentId: parentOrg.id,
        });
        await this.organizationRepository.save(childOrg);

        // Hash password
        const hashedPassword = await bcrypt.hash('password123', 10);

        // Create owner user
        const owner = this.userRepository.create({
            email: 'owner@acme.com',
            password: hashedPassword,
            firstName: 'John',
            lastName: 'Owner',
            role: UserRole.OWNER,
            organizationId: parentOrg.id,
        });
        await this.userRepository.save(owner);

        // Create admin user
        const admin = this.userRepository.create({
            email: 'admin@acme.com',
            password: hashedPassword,
            firstName: 'Jane',
            lastName: 'Admin',
            role: UserRole.ADMIN,
            organizationId: childOrg.id,
        });
        await this.userRepository.save(admin);

        // Create viewer user
        const viewer = this.userRepository.create({
            email: 'viewer@acme.com',
            password: hashedPassword,
            firstName: 'Bob',
            lastName: 'Viewer',
            role: UserRole.VIEWER,
            organizationId: childOrg.id,
        });
        await this.userRepository.save(viewer);

        console.log('Database seeded successfully!');
        console.log('\n Test accounts:');
        console.log(' Owner: owner@acme.com / password123');
        console.log(' Admin: admin@acme.com / password123');
        console.log(' Viewer: viewer@acme.com / password123');
    }
}