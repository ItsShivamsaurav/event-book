import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  // Provides only process availability; database readiness will be expanded later.
  getHealth() {
    return {
      status: 'ok',
      service: 'eventbook-api',
      timestamp: new Date().toISOString(),
    };
  }
}
