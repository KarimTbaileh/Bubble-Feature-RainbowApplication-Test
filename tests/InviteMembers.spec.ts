import { test, expect } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

test.describe('Create Bubble', () => {
    let loginPage: LoginPage;
    const bubbleName = `Test Bubble ${Date.now()}`;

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

    test('TC-01: Verify inviting existing Rainbow user by name', async ({ page }) => {
        const inviteeName: string = 'Karim 2';

        console.log('📋 Starting TC-01 - Inviting user by name');

        await page.waitForTimeout(3000);

        // ====================== 1. الانتقال إلى صفحة All Bubbles ======================
        // ✏️ تعديل: بدل Recent conversations، صرنا ننتقل لـ All Bubbles page زي الـ delete test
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

        console.log('✅ Clean Bubble Names:', bubbleNames);

        if (bubbleNames.length === 0) throw new Error('No bubbles found!');

        // ====================== 3. اختيار Bubble ======================
        let bubbleToOpen = bubbleNames.find(name =>
            name.toLowerCase().includes('karim') || name.toLowerCase().includes('test')
        ) || bubbleNames[0];

        console.log(`🔹 Selected Bubble: ${bubbleToOpen}`);

        // ====================== 4. فتح الـ Bubble ======================
        // ✏️ تعديل: نفلتر الكارد من allBubblesList ونضغط زر "Open bubble" الداخلي فيه
        const bubbleCard = allBubblesList.getByRole('listitem').filter({ hasText: new RegExp(bubbleToOpen.split(' ')[0], 'i') }).first();
        const openBubbleBtn = bubbleCard.getByRole('button', { name: 'Open bubble' });
        await expect(openBubbleBtn).toBeVisible({ timeout: 10000 });
        await openBubbleBtn.click();

        await expect(page.locator('conv-bubble-header').first()).toBeVisible({ timeout: 15000 });
        console.log(`✅ Bubble "${bubbleToOpen}" opened successfully`);

        // ====================== 5. الضغط على زر Add Members ======================
        console.log('👥 Clicking "Add members" button...');
        const addMembersButton = page.getByRole('button', { name: /add members|invite/i })
            .or(page.locator('button.c-button--floating'))
            .first();

        await addMembersButton.click({ timeout: 10000 });

        // ====================== 6. انتظار المودال + ملء الـ Input ======================
        console.log('⏳ Waiting for Add Members modal...');
        const searchInput = page.getByPlaceholder('Invite people by their name');
        await expect(searchInput).toBeVisible({ timeout: 15000 });
        console.log('✅ Add Members modal opened');

        await page.waitForTimeout(1000);
        await searchInput.pressSequentially(inviteeName, { delay: 200 });
        await page.waitForTimeout(1500);

        // ====================== 7. اختيار الشخص من القائمة ======================
        const userItem = page.locator('button[role="listitem"]').filter({ hasText: 'Karim 2' }).first();
        await expect(userItem).toBeVisible({ timeout: 10000 });
        await userItem.click();

        console.log('✅ Karim 2 selected from list');
        await page.waitForTimeout(1000);

        // ====================== 8. الضغط على Apply ======================
        const applyButton = page.getByRole('button').filter({ hasText: 'Apply' }).first();
        await expect(applyButton).toBeVisible();
        await applyButton.click();
        await page.waitForTimeout(3000);
        console.log('✅ Apply button clicked successfully');

        // ====================== 9. التحقق النهائي ======================
        console.log('🔍 Verifying Karim 2 is added to Members list...');
        await page.waitForTimeout(3000);

        const membersList = page.locator('ul[aria-labelledby="invitedUsersLabel"]');
        await expect(membersList).toBeVisible({ timeout: 15000 });

        const karimInMembers = membersList
            .getByRole('listitem')
            .filter({ hasText: 'Karim 2' })
            .first();

        await expect(karimInMembers).toBeVisible({ timeout: 10000 });
        await expect(karimInMembers).toContainText('Karim 2');

        console.log('🎉 Success: Karim 2 is now in the Members list!');
    });

    test('TC-02: Verify inviting multiple members at once', async ({ page }) => {
        const usersToInvite = ['Karim 2', 'Karim Tbaileh'];

        console.log('📋 Starting TC-02 - Inviting multiple users at once');

        await page.waitForTimeout(3000);

        // ====================== 1. الانتقال إلى صفحة All Bubbles ======================
        // ✏️ تعديل: بدل Recent conversations، صرنا ننتقل لـ All Bubbles page زي الـ delete test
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

        console.log('✅ Clean Bubble Names:', bubbleNames);

        if (bubbleNames.length === 0) throw new Error('No bubbles found!');

        // ====================== 3. اختيار Bubble ======================
        let bubbleToOpen = bubbleNames.find(name =>
            name.toLowerCase().includes('karim') || name.toLowerCase().includes('test')
        ) || bubbleNames[0];

        console.log(`🔹 Selected Bubble: ${bubbleToOpen}`);

        // ====================== 4. فتح الـ Bubble ======================
        // ✏️ تعديل: نفلتر الكارد من allBubblesList ونضغط زر "Open bubble" الداخلي فيه
        const bubbleCard = allBubblesList.getByRole('listitem').filter({ hasText: new RegExp(bubbleToOpen.split(' ')[0], 'i') }).first();
        const openBubbleBtn = bubbleCard.getByRole('button', { name: 'Open bubble' });
        await expect(openBubbleBtn).toBeVisible({ timeout: 10000 });
        await openBubbleBtn.click();

        await expect(page.locator('conv-bubble-header').first()).toBeVisible({ timeout: 15000 });
        console.log(`✅ Bubble "${bubbleToOpen}" opened successfully`);

        // ====================== 5. الضغط على زر Add Members ======================
        console.log('👥 Clicking "Add members" button...');
        const addMembersButton = page.getByRole('button', { name: /add members|invite/i })
            .or(page.locator('button.c-button--floating'))
            .first();

        await addMembersButton.click({ timeout: 10000 });

        // ====================== 6. انتظار المودال ======================
        console.log('⏳ Waiting for Add Members modal...');
        const searchInput = page.getByPlaceholder('Invite people by their name');
        await expect(searchInput).toBeVisible({ timeout: 15000 });
        console.log('✅ Add Members modal opened');

        // ====================== 7. إضافة اليوزرز ======================
        for (const user of usersToInvite) {
            console.log(`➕ Adding user: ${user}`);

            await searchInput.clear();
            await page.waitForTimeout(2000);
            await searchInput.pressSequentially(user, { delay: 150 });
            await page.waitForTimeout(2000);

            const userItem = page.locator('button[role="listitem"]').filter({ hasText: user }).first();
            await expect(userItem).toBeVisible({ timeout: 10000 });
            await userItem.click();

            await page.waitForTimeout(800);
        }

        // ====================== 8. الضغط على Apply ======================
        console.log('✅ All users selected, clicking Apply...');
        const applyButton = page.getByRole('button').filter({ hasText: 'Apply' }).first();
        await expect(applyButton).toBeVisible({ timeout: 10000 });
        await applyButton.click();
        await page.waitForTimeout(3000);
        console.log('✅ Apply button clicked successfully');

        // ====================== 9. التحقق النهائي ======================
        console.log('🔍 Verifying users are added to Members list...');

        const membersList = page.locator('ul[aria-labelledby="invitedUsersLabel"]');
        await expect(membersList).toBeVisible({ timeout: 15000 });

        for (const user of usersToInvite) {
            const userInList = membersList
                .getByRole('listitem')
                .filter({ hasText: user })
                .first();

            await expect(userInList).toBeVisible({ timeout: 10000 });
            await expect(userInList).toContainText(user);
            console.log(`✅ ${user} is successfully added to the bubble`);
        }

        console.log('🎉 Success: Multiple members invited successfully!');
    });
});