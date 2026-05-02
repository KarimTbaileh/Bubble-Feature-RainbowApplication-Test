// tests/pages/LoginPage.ts
import { Page, expect } from '@playwright/test';

export default class LoginPage {
    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async goToLoginPage() {
        await this.page.goto('https://web.openrainbow.net/rb/2.172.3/login', {
            waitUntil: 'domcontentloaded',
            timeout: 45000
        });

        await expect(
            this.page.getByRole('textbox', { name: 'Please enter your login' })
        ).toBeVisible({ timeout: 30000 });
    }

    async login(username: string, password: string) {
        const usernameInput = this.page.getByRole('textbox', { name: 'Please enter your login' });
        const loginBtn = this.page.locator('#button-1f426a4c-4923-412f-b843-9bd82f6dfc80').or(this.page.getByRole('button', { name: 'Continue' }));

        // خطوة 1: إدخال الإيميل + انتظار الزر يصبح مفعل
        console.log('➡️ Entering username...');
        await usernameInput.fill(username);

        console.log('⏳ Waiting for Continue button to be ENABLED...');
        await expect(loginBtn).toBeEnabled({ timeout: 20000 });   // هذه هي النقطة المهمة

        await loginBtn.click();
        console.log('✅ Clicked Continue after username');

        // خطوة 2: انتظار حقل كلمة المرور
        console.log('➡️ Waiting for password field...');
        const passwordInput = this.page.getByRole('textbox', { name: /password|Enter your password/i })
            .or(this.page.locator('input[type="password"]'));

        await expect(passwordInput).toBeVisible({ timeout: 25000 });
        console.log('✅ Password field visible');

        await passwordInput.fill(password);
        await expect(this.page.locator(".c-button__label")).toBeEnabled({ timeout: 20000 });
        await this.page.locator(".c-button__label").click();
    
        await this.page.waitForTimeout(2500);
        const allButtons = this.page.getByRole('button', { name: 'Continue' });
        if (await allButtons.count() > 1) {
            console.log('➡️ Clicking the last button...');
            await allButtons.last().click();
        }

        // انتظار الدخول النهائي
        console.log('⏳ Waiting for redirect to /main/home...');
        await expect(this.page).toHaveURL(/\/main\/home/, { timeout: 35000 });
        console.log('🎉 Login successful!');
    }
}