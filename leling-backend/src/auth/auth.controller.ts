import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser, AuthedUser } from './current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signup')
  signup(@Body()
  body: {
    email: string;
    password: string;
    name: string;
    age?: number;
    phone?: string;
    familyContact?: string;
  }) {
    return this.auth.signup(body);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.auth.login(body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() me: AuthedUser) {
    const user = await this.auth.findById(me.id);
    if (!user) throw new NotFoundException();
    return user;
  }
}
