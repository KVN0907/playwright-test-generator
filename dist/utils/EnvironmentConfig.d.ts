import { GeneratorConfig } from '../types';
export declare class EnvironmentConfig {
    private environment;
    constructor(env?: string);
    load(): Promise<GeneratorConfig>;
    validateConfig(config: GeneratorConfig): boolean;
}
//# sourceMappingURL=EnvironmentConfig.d.ts.map