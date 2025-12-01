import { test, expect } from '@playwright/test';

const credentials = {
    bstackUsername: 'shannon.c+demo@browserstack.com',
    bstackPassword: 'testingisfun99'
}

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.75 Safari/537.36';

test('test', async ({ browser }) => {
  const antiBotArgs = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--no-first-run',
        '--disable-blink-features=AutomationControlled',
    ];

  const context = await browser.newContext({
        args: antiBotArgs,
        userAgent: USER_AGENT,
        ignoreHTTPSErrors: true, 
    });

    await context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
        Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
        
        Object.defineProperty(navigator, 'plugins', {
            get: () => [
                { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer' },
                { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiecfcc' },
            ],
        });

        Object.defineProperty(navigator, 'languages', {
            get: () => ['en-US', 'en'],
        });

        if (!window.chrome) {
            window.chrome = {};
        }
        window.chrome.app = { isInstalled: false };
        window.chrome.webstore = { isInstalled: false };
        window.chrome.runtime = {};

        if (typeof navigator.permissions !== 'undefined') {
            const originalQuery = navigator.permissions.query;
            navigator.permissions.query = async (parameters) => {
                const result = await originalQuery(parameters);
                if (parameters.name === 'notifications') {
                    return { ...result, state: 'denied' }; 
                }
                return result;
            };
        }
    });
    
  const page = await context.newPage();

  await page.goto('https://www.browserstack.com/');
  await page.waitForTimeout(500 + Math.random() * 500);
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.waitForTimeout(500 + Math.random() * 500);
  await expect(page).toHaveURL(/sign_in/);
  await page.getByRole('link', { name: 'Sign in with Google' }).click();
  await page.getByRole('textbox', { name: 'Email or phone' }).fill(credentials.bstackUsername);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('textbox', { name: 'Enter your password' }).fill(credentials.bstackPassword);
  await page.getByRole('button', { name: 'Next' }).click();

});