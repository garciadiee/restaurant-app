import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { Role } from '../common/enums';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const existing = await usersService.findByEmail('admin@restaurant.com');
  if (existing) {
    console.log('Admin user already exists, skipping seed.');
  } else {
    await usersService.create({
      name: 'Admin',
      email: 'admin@restaurant.com',
      password: 'admin123',
      role: Role.ADMIN,
    });
    console.log('Default admin user created:');
    console.log('  Email:    admin@restaurant.com');
    console.log('  Password: admin123');
  }

  await app.close();
}

seed();
