"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NavigationHelper = void 0;
class NavigationHelper {
    static getNavigationPaths() {
        return {
            'user-management': [
                {
                    action: 'click',
                    selector: '[data-testid="users-menu"], a:has-text("Users"), button:has-text("Users")',
                    description: 'Navigate to Users section'
                },
                {
                    action: 'click',
                    selector: '[data-testid="manage-users"], a:has-text("Manage"), button:has-text("Manage")',
                    description: 'Open User Management'
                }
            ],
            'settings': [
                {
                    action: 'click',
                    selector: '[data-testid="settings"], a:has-text("Settings"), button:has-text("Settings")',
                    description: 'Navigate to Settings'
                }
            ],
            'dashboard': [
                {
                    action: 'click',
                    selector: '[data-testid="dashboard"], a:has-text("Dashboard"), button:has-text("Dashboard")',
                    description: 'Navigate to Dashboard'
                }
            ],
            'profile': [
                {
                    action: 'click',
                    selector: '[data-testid="profile"], .profile-menu, button:has-text("Profile")',
                    description: 'Navigate to Profile'
                }
            ]
        };
    }
    static async navigateToPath(page, pathName) {
        const paths = this.getNavigationPaths();
        const navigationSteps = paths[pathName];
        if (!navigationSteps) {
            throw new Error(`Navigation path '${pathName}' not found`);
        }
        console.log(`🧭 Navigating via path: ${pathName}`);
        for (const step of navigationSteps) {
            console.log(`  ${step.description}`);
            switch (step.action) {
                case 'click':
                    if (step.selector) {
                        await page.locator(step.selector).first().click();
                        await page.waitForLoadState('networkidle');
                    }
                    break;
                case 'navigate':
                    if (step.url) {
                        await page.goto(step.url);
                        await page.waitForLoadState('networkidle');
                    }
                    break;
                case 'wait':
                    await page.waitForTimeout(2000);
                    break;
            }
        }
    }
}
exports.NavigationHelper = NavigationHelper;
//# sourceMappingURL=NavigationHelper.js.map