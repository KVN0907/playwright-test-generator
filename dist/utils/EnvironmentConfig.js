"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvironmentConfig = void 0;
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class EnvironmentConfig {
    constructor(env = 'qa') {
        this.environment = env;
    }
    async load() {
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
            environment: this.environment,
            headless: process.env.HEADLESS === 'true'
        };
    }
    validateConfig(config) {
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
exports.EnvironmentConfig = EnvironmentConfig;
//# sourceMappingURL=EnvironmentConfig.js.map