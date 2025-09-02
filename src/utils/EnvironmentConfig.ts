import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import { GeneratorConfig } from '../types';

export class EnvironmentConfig {
  private environment: string;

  constructor(env: string = 'qa') {
    this.environment = env;
  }

  async load(): Promise<GeneratorConfig> {
    // Try to load from .env files
    const envPath = path.resolve(process.cwd(), `.env.${this.environment}`);
    
    if (fs.existsSync(envPath)) {
      console.log(`Loading environment from: ${envPath}`);
      dotenv.config({ path: envPath });
    }

    const ENV = this.environment.toUpperCase();
    
    return {
      baseUrl: process.env.APP_URL || process.env[`${ENV}_APP_URL`] || '',
      username: process.env[`${ENV}_USERNAME`] || process.env.USERNAME || '',
      password: process.env[`${ENV}_PASSWORD`] || process.env.PASSWORD || '',
      outputDir: process.env.OUTPUT_DIR || './tests',
      environment: this.environment as 'dev' | 'qa' | 'prod',
      headless: process.env.HEADLESS === 'true'
    };
  }

  validateConfig(config: GeneratorConfig): boolean {
    if (!config.baseUrl) {
      console.error('❌ Missing baseUrl in configuration');
      return false;
    }
    if (!config.username) {
      console.error('❌ Missing username in configuration');
      return false;
    }
    if (!config.password) {
      console.error('❌ Missing password in configuration');
      return false;
    }
    return true;
  }
}