import { Page } from '@playwright/test';
import { ElementInfo } from '../types';
export declare class PageObjectGenerator {
    private page;
    constructor(page: Page);
    generatePageObject(pageName: string, outputDir: string): Promise<string>;
    analyzePage(): Promise<ElementInfo[]>;
    private analyzeButtons;
    private analyzeInputs;
    private analyzeLinks;
    private analyzeHeadings;
    private analyzeSelects;
    private generateSelector;
    private generateVariableName;
    private generatePageObjectCode;
    private generateMethods;
}
//# sourceMappingURL=PageObjectGenerator.d.ts.map