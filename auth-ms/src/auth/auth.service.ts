import { HttpStatus, Injectable } from '@nestjs/common';
import { LoginUserDto, RegisterUserDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { RpcException } from '@nestjs/microservices';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtTokenPayload } from './interfaces/jwt-token-payload.interface';
import { envs } from 'src/config';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}
  async signJWT(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }
  async registerUser(registerUserDto: RegisterUserDto) {
    const { email, name, password } = registerUserDto;
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: email },
      });
      if (user) {
        throw new RpcException({
          status: 400,
          message: 'User already exists',
        });
      }
      const newUser = await this.prisma.user.create({
        data: {
          email: email,
          password: bcrypt.hashSync(password, 10),
          name: name,
        },
      });
      const info = { id: newUser.id, name: newUser.name, email: newUser.email };
      return {
        user: info,
        token: await this.signJWT(info),
      };
    } catch (error) {
      if (error instanceof RpcException) {
        throw error;
      }

      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async loginUser(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: email },
      });
      if (!user) {
        throw new RpcException({
          status: 400,
          message: 'Invalid credentials',
        });
      }
      const isPasswordValid = bcrypt.compareSync(password, user.password);
      if (!isPasswordValid) {
        throw new RpcException({
          status: 400,
          message: 'Invalid credentials',
        });
      }
      const info = { id: user.id, name: user.name, email: user.email };
      return {
        user: info,
        token: await this.signJWT(info),
      };
    } catch (error) {
      if (error instanceof RpcException) {
        throw error;
      }

      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async verifyToken(token: string) {
    try {
      const { sub, iat, exp, ...user } =
        this.jwtService.verify<JwtTokenPayload>(token, {
          secret: envs.jwtSecret,
        });
      return {
        user: user,
        token: await this.signJWT(user),
      };
    } catch {
      throw new RpcException({
        status: 401,
        message: 'Invalid Token',
      });
    }
  }
}
