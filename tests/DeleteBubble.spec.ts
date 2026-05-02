// tests/specs/bubbles/delete-bubble.spec.ts
import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Delete Bubble from All Bubbles Page', () => {
    let loginPage: LoginPage;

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

    test('Verify organizer can delete bubble from All Bubbles page', async ({ page }) => {
        console.log('📋 Starting - Verify organizer can delete bubble');

        await page.waitForTimeout(3000);

        // ====================== 1. الانتقال إلى صفحة All Bubbles ======================
        console.log('🚀 Navigating to All Bubbles page...');
        const collaborateBtn = page.getByRole('button', { name: 'Collaborate with bubbles' });
        await expect(collaborateBtn).toBeVisible({ timeout: 15000 });
        await collaborateBtn.click();

        const allBubblesList = page.getByRole('list', { name: /All bubbles/ });
        await expect(allBubblesList).toBeVisible({ timeout: 15000 });
        console.log('✅ Arrived at All Bubbles page');

        // ====================== 2. استخراج البيانات والعدد قبل الحذف ======================
        const listItems = allBubblesList.getByRole('listitem');
        const initialCount = await listItems.count();
        console.log(`Initial bubbles count: ${initialCount}`);

        if (initialCount === 0) throw new Error('No bubbles found in the list!');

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

        let bubbleToDelete = bubbleNames.find(name => 
            name.toLowerCase().includes('karim') || name.toLowerCase().includes('test') || name.toLowerCase().includes('edited')
        ) || bubbleNames[0];

        console.log(`🔹 Bubble selected for deletion: ${bubbleToDelete}`);

        // ====================== 3. تنفيذ عملية الحذف من الكارد ======================
        const bubbleCard = allBubblesList.getByRole('listitem').filter({ hasText: new RegExp(bubbleToDelete.split(' ')[0], 'i') }).first();
        
        const advancedOptionsBtn = bubbleCard.getByRole('button', { name: 'Advanced options' });
        await expect(advancedOptionsBtn).toBeVisible({ timeout: 10000 });
        await advancedOptionsBtn.click();
        console.log('✅ Clicked Advanced options on bubble card');

        const deleteOption = page.getByText('Delete bubble').filter({ visible: true }).first();
        await expect(deleteOption).toBeVisible({ timeout: 10000 });
        await deleteOption.click();
        console.log('✅ Clicked Delete bubble option');

        await page.waitForTimeout(2000);
        const confirmDeleteBtn = page.getByRole('button', { name: 'Delete' });
        await expect(confirmDeleteBtn).toBeVisible({ timeout: 10000 });
        await confirmDeleteBtn.click();
        console.log('✅ Confirmed deletion in modal');

        await page.waitForTimeout(4000); // زيادة وقت الانتظار قليلاً للتأكد من تحديث الواجهة

        // ====================== 4. التحقق النهائي ======================
        console.log('🔍 Verifying deletion...');

        // أ. التحقق من أن العدد أصبح أقل من السابق
        const finalCount = await allBubblesList.getByRole('listitem').count();
        console.log(`Final bubbles count: ${finalCount}`);
        
        expect(finalCount).toBeLessThan(initialCount);
        console.log('✅ Total count decreased');

        // ب. التحقق من أن الاسم المحذوف لم يعد موجوداً
        const remainingItems = allBubblesList.getByRole('listitem').filter({ hasText: bubbleToDelete });
        await expect(remainingItems).toHaveCount(0, { timeout: 10000 });
        
        console.log(`🎉 Success: Bubble "${bubbleToDelete}" has been deleted!`);
    });
});
