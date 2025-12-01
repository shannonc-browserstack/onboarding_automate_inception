import { test, expect } from '@playwright/test';

test('Amazon iPhone X Search, Filter, and Summarize', async ({ page }) => {

    const searchTerm = "iPhone X";
    const sortOptionText = 'Price: High to Low';

    await test.step('-------------------------->Navigate to Amazon and check for bot detection', async () => {
        console.log('Navigating to Amazon...');
        await page.goto('https://www.amazon.com/');

        const continueButton = page.getByRole('button', { name: 'Continue shopping', exact: true });

        const isBotCheckPresent = await continueButton.isVisible();

        if (isBotCheckPresent) {
            console.log('-------------------------->Bot detection page detected. Clicking "Continue shopping" to proceed.');
            await continueButton.click();
            await page.waitForTimeout(3000); 
        } 
    });

    await test.step(`Search for "${searchTerm}"`, async () => {
        const searchBox = page.locator('#twotabsearchtextbox').or(page.getByLabel('Search Amazon'));
        await searchBox.fill(searchTerm);
        await page.click('input#nav-search-submit-button');
        console.log(`-------------------------->Search results page for "${searchTerm}" loaded.`);
    });

    await test.step(`Apply filter`, async () => {
        await page.locator('xpath=//*[@id="p_n_g-1003517064111/69690504011"]/span/a/div').click();
        console.log(`-------------------------->Filter applied`);
    });

    await test.step(`Apply sort by "${sortOptionText}"`, async () => {
        const sortDropdown = page.locator('#s-result-sort-select');
        await sortDropdown.selectOption({ label: sortOptionText });
        await page.waitForURL({ waitUntil: 'networkidle' });
        console.log(`-------------------------->Sorting applied: ${sortOptionText}.`);
    });

    await test.step('Scrape product data', async () => {
        const productList = [];
        const productLocators = page.locator('.s-result-item[data-component-type="s-search-result"]');
        const productCount = await productLocators.count();
        
        console.log(`\nFound ${productCount} products on the first page. Extracting data...`);
        console.log('----------------------------------------------------');

        for (let i = 0; i < productCount; i++) {
            const product = productLocators.nth(i);

            const titleElement = product.locator('h2 a.a-link-normal');
            const priceWhole = product.locator('.a-price-whole');
            const priceFraction = product.locator('.a-price-fraction');

            const name = await titleElement.textContent();
            const link = await titleElement.getAttribute('href');
            const fullLink = link ? `https://www.amazon.com${link}` : 'Link not found';

            let price = 'Price unavailable';
            if (await priceWhole.isVisible()) {
                const wholePart = await priceWhole.textContent() || '';
                const fractionPart = await priceFraction.textContent() || '00';
                price = `$${wholePart.trim()}.${fractionPart.trim()}`;
            }

            if (name && name.trim()) {
                productList.push({
                    name: name.trim(),
                    price: price,
                    link: fullLink
                });
            }
        }

        console.log('Scraped Product List:');
        productList.forEach((item, index) => {
            console.log(`\n--- Product ${index + 1} ---`);
            console.log(`Product Name: ${item.name}`);
            console.log(`Price:        ${item.price}`);
            console.log(`Details Link: ${item.link}`);
        });

        console.log('\n----------------------------------------------------');
        console.log(`Scraping complete. Total products logged: ${productList.length}`);
    });
});