import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Reports whether the API process is available.
  @Get('health')
  @ApiOperation({ summary: 'API health check' })
  getHealth() {
    return this.appService.getHealth();
  }
}
