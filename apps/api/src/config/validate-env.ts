import { plainToInstance } from 'class-transformer';
import { IsOptional, IsPort, IsString, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString() DATABASE_HOST = 'localhost';
  @IsPort() DATABASE_PORT = '5432';
  @IsString() DATABASE_NAME = 'eventbook';
  @IsString() DATABASE_USER = 'postgres';
  @IsString() DATABASE_PASSWORD = 'postgres';
  @IsOptional() @IsPort() API_PORT?: string;
  @IsOptional() @IsPort() WEB_PORT?: string;
  @IsOptional() @IsString() CORS_ORIGIN?: string;
  @IsOptional() @IsString() JWT_SECRET?: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) throw new Error(errors.toString());
  return validated;
}
