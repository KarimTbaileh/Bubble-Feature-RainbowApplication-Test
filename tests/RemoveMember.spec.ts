// tests/specs/bubbles/remove-member.spec.ts
import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Remove Member from Bubble', () => {
    let loginPage: LoginPage;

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

    test('TC-01: Verify organizer can remove a member', async ({ page }) => {
        const memberToRemove = 'Karim 2';

        console.log('📋 Starting TC-03 - Verify organizer can remove a member');

        await page.waitForTimeout(3000);

        // ====================== 1. الانتقال إلى صفحة All Bubbles ======================
        console.log('🚀 Navigating to All Bubbles page...');
        const collaborateBtn = page.getByRole('button', { name: 'Collaborate with bubbles' });
        await expect(collaborateBtn).toBeVisible({ timeout: 15000 });
        await collaborateBtn.click();

        // التأكد من الوصول للصفحة (All bubbles list)
        const allBubblesList = page.getByRole('list', { name: /All bubbles/ });
        await expect(allBubblesList).toBeVisible({ timeout: 15000 });
        console.log('✅ Arrived at All Bubbles page');

        // ====================== 2. اختيار وفتح الـ Bubble ======================
        const listItems = allBubblesList.getByRole('listitem');
        const count = await listItems.count();
        
        const bubbleNames: string[] = [];
        for (let i = 0; i < count; i++) {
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
            name.toLowerCase().includes('karim') || name.toLowerCase().includes('test') || name.toLowerCase().includes('edited')
        ) || bubbleNames[0];

        console.log(`🔹 Opening Bubble: ${bubbleToOpen}`);

        // استخدام فلتر دقيق لفتح الـ Bubble المطلوبة
        const bubbleItem = listItems.filter({ hasText: new RegExp(bubbleToOpen.split(' ')[0], 'i') }).first();
        await bubbleItem.scrollIntoViewIfNeeded();
        await bubbleItem.click();

        await expect(page.locator('conv-bubble-header').first()).toBeVisible({ timeout: 15000 });
        console.log(`✅ Bubble "${bubbleToOpen}" opened successfully`);

        // ====================== 3. انتظار ظهور قائمة الأعضاء (Members List) ======================
        console.log('👥 Waiting for Members list to be visible...');
        const membersList = page.locator('ul[aria-labelledby="invitedUsersLabel"]');
        await expect(membersList).toBeVisible({ timeout: 15000 });
        console.log('✅ Members list is visible');

        // ====================== 4. حذف اليوزر ======================
        console.log(`🗑️ Removing member: ${memberToRemove}`);

        // حساب عدد الأعضاء قبل الحذف
        const initialMemberCount = await membersList.getByRole('listitem').count();
        console.log(`Initial member count: ${initialMemberCount}`);

        const userRow = page.getByLabel(memberToRemove).first();
        await expect(userRow).toBeVisible({ timeout: 12000 });

        // Hover مهم جداً عشان تظهر أيقونة الـ 3 نقاط
        await userRow.hover({ timeout: 5000 });
        console.log('✅ Hovered on user row');

        const advancedOptionsBtn = userRow.getByRole('button', { name: 'Advanced options' }).first();
        await expect(advancedOptionsBtn).toBeVisible({ timeout: 10000 });
        await advancedOptionsBtn.click();
        console.log('✅ Clicked Advanced options menu');

        const removeButton = page.locator('div').filter({ hasText: /^Remove member$/ }).first();
        await expect(removeButton).toBeVisible({ timeout: 10000 });
        await removeButton.click();
        console.log('✅ Clicked Remove member');

        await page.waitForTimeout(2500);

        // ====================== 5. التحقق النهائي ======================
        console.log(`🔍 Verifying that ${memberToRemove} was removed...`);

        // التحقق من أن العدد قل بمقدار 1
        await expect(membersList.getByRole('listitem'))
              .toHaveCount(initialMemberCount - 1, { timeout: 10000 });

        console.log(`🎉 Success: ${memberToRemove} has been successfully removed from the bubble!`);
    });
});
