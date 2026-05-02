import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Edit Bubble Name', () => {
    let loginPage: LoginPage;
    const newBubbleName = `Edited Bubble ${Date.now()}`;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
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

    test('TC-01: Verify organizer can edit bubble name', async ({ page }) => {
        console.log('📋 Starting TC-01 - Verify organizer can edit bubble name');

        await page.waitForTimeout(3000);

        // ====================== 1. الانتقال إلى صفحة All Bubbles ======================
        // ✏️ تعديل: بدل Recent conversations، صرنا ننتقل لـ All Bubbles page
        console.log('🚀 Navigating to All Bubbles page...');
        const collaborateBtn = page.getByRole('button', { name: 'Collaborate with bubbles' });
        await expect(collaborateBtn).toBeVisible({ timeout: 15000 });
        await collaborateBtn.click();

        const allBubblesList = page.getByRole('list', { name: /All bubbles/ });
        await expect(allBubblesList).toBeVisible({ timeout: 15000 });
        console.log('✅ Arrived at All Bubbles page');

        // ====================== 2. استخراج أسماء الـ Bubbles ======================
        // ✏️ تعديل: صرنا نقرأ من allBubblesList بدل recentList
        console.log('🔍 Getting all bubbles...');
        const listItems = allBubblesList.getByRole('listitem');
        const initialCount = await listItems.count();

        if (initialCount === 0) throw new Error('No bubbles found!');

        const bubbleNames: string[] = [];
        for (let i = 0; i < initialCount; i++) {
            const text = await listItems.nth(i).textContent();
            if (text) {
                const cleanName = text.split('Open bubble')[0].trim();
                if (cleanName && cleanName.length > 1) {
                    bubbleNames.push(cleanName);
                }
            }
        }

        if (bubbleNames.length === 0) throw new Error('No bubbles found!');

        let bubbleToOpen = bubbleNames.find(name =>
            name.toLowerCase().includes('karim') || name.toLowerCase().includes('test')
        ) || bubbleNames[0];

        console.log(`🔹 Opening Bubble: ${bubbleToOpen}`);

        // ====================== 3. فتح الـ Bubble ======================
        // ✏️ تعديل: نفلتر الكارد من allBubblesList ونضغط زر "Open bubble" الداخلي فيه
        const bubbleCard = allBubblesList.getByRole('listitem').filter({ hasText: new RegExp(bubbleToOpen.split(' ')[0], 'i') }).first();
        const openBubbleBtn = bubbleCard.getByRole('button', { name: 'Open bubble' });
        await expect(openBubbleBtn).toBeVisible({ timeout: 10000 });
        await openBubbleBtn.click();

        await expect(page.locator('conv-bubble-header').first()).toBeVisible({ timeout: 15000 });
        console.log(`✅ Bubble "${bubbleToOpen}" opened successfully`);

        // ====================== 4. تعديل اسم الـ Bubble ======================
        console.log('⚙️ Editing bubble name...');

        const advancedOptionsBtnHeader = page.locator('conv-bubble-header').first().getByRole('button', { name: 'Advanced options' });
        await expect(advancedOptionsBtnHeader).toBeVisible({ timeout: 10000 });
        await advancedOptionsBtnHeader.click();
        console.log('✅ Clicked Advanced options button in header');

        const bubbleParametersBtn = page.locator('div').filter({ hasText: 'Bubble parameters' }).nth(3);
        await expect(bubbleParametersBtn).toBeVisible({ timeout: 10000 });
        await bubbleParametersBtn.click();
        console.log('✅ Clicked Bubble parameters');
        await page.waitForTimeout(2000);

        const bubbleNameTextbox = page.getByRole('textbox', { name: 'Bubble name' });
        await expect(bubbleNameTextbox).toBeVisible({ timeout: 10000 });
        await bubbleNameTextbox.clear();
        await page.waitForTimeout(1000);
        await bubbleNameTextbox.pressSequentially(newBubbleName, { delay: 200 });
        console.log(`✅ Entered new bubble name: ${newBubbleName}`);
        await page.waitForTimeout(2000);

        const applyButton = page.getByRole('button', { name: 'Apply' });
        await expect(applyButton).toBeVisible({ timeout: 10000 });
        await applyButton.click();
        console.log('✅ Clicked Apply button');

        // ====================== 5. التحقق من الاسم الجديد ======================
        console.log(`🔍 Verifying new bubble name: ${newBubbleName}`);
        const updatedNameLocator = page.locator('conv-bubble-header').getByRole('paragraph').filter({ hasText: newBubbleName });
        await expect(updatedNameLocator).toBeVisible({ timeout: 15000 });
        console.log(`🎉 Success: Bubble name successfully updated to "${newBubbleName}"!`);
    });
});