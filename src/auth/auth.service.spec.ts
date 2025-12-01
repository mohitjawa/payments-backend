import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: { findByEmail: jest.Mock; create: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    } as any;

    jwtService = {
      signAsync: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
  });

  it('registers a new user and returns response', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({ id: 1, email: 'test@example.com' });
    jwtService.signAsync.mockResolvedValue('test-token');

    const result = await authService.register({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(usersService.findByEmail).toHaveBeenCalledWith('test@example.com');
    expect(usersService.create).toHaveBeenCalled();
    // expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: 1, email: 'test@example.com' });
    expect(result).toEqual({ message: 'Registration successful. Please log in.', user: { id: 1, email: 'test@example.com' } });
  });
});
