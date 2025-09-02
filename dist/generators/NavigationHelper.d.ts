import { Page } from '@playwright/test';
import { NavigationStep } from '../types';
export declare class NavigationHelper {
    static getNavigationPaths(): Record<string, NavigationStep[]>;
    static navigateToPath(page: Page, pathName: string): Promise<void>;
}
//# sourceMappingURL=NavigationHelper.d.ts.map