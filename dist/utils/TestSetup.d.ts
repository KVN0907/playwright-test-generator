import { Page, BrowserContext } from '@playwright/test';
import { SetupOptions } from '../types';
export declare class TestSetup {
    private page;
    private context;
    constructor(page: Page, context: BrowserContext);
    setup(options?: SetupOptions): Promise<void>;
    private performLogin;
}
//# sourceMappingURL=TestSetup.d.ts.map