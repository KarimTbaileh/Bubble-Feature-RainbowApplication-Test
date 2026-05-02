// tests/specs/bubbles/create-bubble.spec.ts
import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Create Bubble', () => {
    let loginPage: LoginPage;
    const bubbleName = `Test Bubble ${Date.now()}`;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);     // 120 ثانية مؤقتاً للـ login

        loginPage = new LoginPage(page);

        console.log('🌐 Going to login page...');
        await loginPage.goToLoginPage();

        console.log('🔑 Starting login...');
        await loginPage.login(
            process.env.TEST_USERNAME!,
            process.env.TEST_PASSWORD!
        );

        console.log('✅ Successfully logged in');
    });

   test('TC-01: Verify user can create a bubble with valid name', async ({ page }) => {
    await page.getByRole('button', { name: 'Collaborate with bubbles' }).click();
    await expect(page).toHaveURL(/.*\/main\/roomlist/);

    await page.getByRole('button', { name: 'Create a bubble' }).click();

    await page.getByRole('textbox', { name: 'Bubble name' }).fill(bubbleName);

    await page.getByRole('button', { name: 'Next' }).click();
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: 'Next' }).click();
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page).toHaveURL(/.*\/main\/conversation/);

    // ====================== التحقق من وجود الـ Bubble في All Bubbles page ======================
    // ✏️ تعديل: بدل التحقق من Recent conversations، ننتقل لـ All Bubbles page ونتحقق هناك
    console.log('🚀 Navigating to All Bubbles page to verify creation...');
    const collaborateBtn = page.getByRole('button', { name: 'Collaborate with bubbles' });
    await expect(collaborateBtn).toBeVisible({ timeout: 15000 });
    await collaborateBtn.click();

    const allBubblesList = page.getByRole('list', { name: /All bubbles/ });
    await expect(allBubblesList).toBeVisible({ timeout: 15000 });
    console.log('✅ Arrived at All Bubbles page');

    const newBubble = allBubblesList.getByRole('listitem').filter({ hasText: bubbleName }).first();
    await expect(newBubble).toBeVisible({ timeout: 10000 });
    console.log(`🎉 Success: Bubble "${bubbleName}" found in All Bubbles page!`);
});

    test('TC-02: Verify error when bubble name < 3 characters', async ({ page }) => {
        await page.getByRole('button', { name: 'Collaborate with bubbles' }).click();
        await page.getByRole('button', { name: 'Create a bubble' }).click();

        await page.getByRole('textbox', { name: 'Bubble name' }).fill('ab');

        // التحقق من ظهور رسالة الخطأ
        await expect(page.getByText('Bubble name must be at least')).toBeVisible({ timeout: 10000 });

        // التحقق أن زر Next معطل
        await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
        console.log('✅ Correctly handled short bubble name with error message and disabled Next button');
    });
    


});