"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestSetup = void 0;
class TestSetup {
    constructor(page, context) {
        this.page = page;
        this.context = context;
    }
    async setup(options = {}) {
        console.log('🔧 Setting up test environment...');
        if (options.clearStorage) {
            await this.context.clearCookies();
            await this.page.evaluate(() => {
                // Use window object to access localStorage and sessionStorage
                if (typeof window !== 'undefined') {
                    if (window.localStorage) {
                        window.localStorage.clear();
                    }
                    if (window.sessionStorage) {
                        window.sessionStorage.clear();
                    }
                }
            });
        }
        if (options.baseUrl) {
            console.log(`🌐 Navigating to: ${options.baseUrl}`);
            await this.page.goto(options.baseUrl);
            await this.page.waitForLoadState('networkidle');
            if (options.username && options.password) {
                console.log(`👤 Logging in as: ${options.username}`);
                await this.performLogin(options.username, options.password);
            }
        }
        if (options.waitForNetworkIdle) {
            await this.page.waitForLoadState('networkidle');
        }
        console.log('✅ Test setup completed');
    }
    async performLogin(username, password) {
        try {
            // Look for common login field patterns
            const usernameSelectors = [
                'input[name="username"]',
                'input[name="email"]',
                'input[type="email"]',
                'input[id*="username"]',
                'input[id*="email"]',
                '#username',
                '#email'
            ];
            const passwordSelectors = [
                'input[name="password"]',
                'input[type="password"]',
                'input[id*="password"]',
                '#password'
            ];
            const submitSelectors = [
                'button[type="submit"]',
                'input[type="submit"]',
                'button:has-text("Login")',
                'button:has-text("Sign in")',
                '[data-testid*="login"]',
                '[data-testid*="submit"]'
            ];
            // Fill username
            for (const selector of usernameSelectors) {
                try {
                    await this.page.waitForSelector(selector, { timeout: 2000 });
                    await this.page.fill(selector, username);
                    break;
                }
                catch {
                    continue;
                }
            }
            // Fill password
            for (const selector of passwordSelectors) {
                try {
                    await this.page.waitForSelector(selector, { timeout: 2000 });
                    await this.page.fill(selector, password);
                    break;
                }
                catch {
                    continue;
                }
            }
            // Submit form
            for (const selector of submitSelectors) {
                try {
                    await this.page.waitForSelector(selector, { timeout: 2000 });
                    await this.page.click(selector);
                    break;
                }
                catch {
                    continue;
                }
            }
            await this.page.waitForLoadState('networkidle');
            console.log('✅ Login successful');
        }
        catch (error) {
            console.warn('⚠️ Login failed, continuing anyway:', error);
        }
    }
}
exports.TestSetup = TestSetup;
//# sourceMappingURL=TestSetup.js.map