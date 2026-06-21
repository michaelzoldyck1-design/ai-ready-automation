import {expect, test} from '@playwright/test'

const standardUser = {
	username: 'standard_user',
	password: 'secret_sauce',
}

const productsToAdd = ['Sauce Labs Backpack', 'Sauce Labs Bike Light']

const checkoutInfo = {
	firstName: 'Test',
	lastName: 'User',
	postalCode: '12345',
}

test.describe('Sauce Demo purchase flow', () => {
	test('standard_user can complete a full purchase with page verifications', async ({
		page,
	}) => {
		await page.goto('/')

		await expect(page).toHaveURL('https://www.saucedemo.com/')

		await expect(page.locator('#user-name')).toBeVisible()
		await page.locator('#user-name').fill(standardUser.username)
		await page.locator('#password').fill(standardUser.password)
		await page.locator('#login-button').click()

		await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html')
		await expect(page.locator('.title')).toHaveText('Products')

		for (const productName of productsToAdd) {
			const item = page.locator('.inventory_item', {
				has: page.getByText(productName),
			})
			await item.getByRole('button', {name: 'Add to cart'}).click()
		}

		await expect(page.locator('.shopping_cart_badge')).toHaveText('2')

		await page.locator('.shopping_cart_link').click()

		await expect(page).toHaveURL('https://www.saucedemo.com/cart.html')
		await expect(page.locator('.title')).toHaveText('Your Cart')
		await expect(page.locator('.cart_item')).toHaveCount(2)

		await page.locator('[data-test="checkout"]').click()

		await expect(page).toHaveURL(
			'https://www.saucedemo.com/checkout-step-one.html',
		)
		await expect(page.locator('.title')).toHaveText(
			'Checkout: Your Information',
		)

		await page.locator('#first-name').fill(checkoutInfo.firstName)
		await page.locator('#last-name').fill(checkoutInfo.lastName)
		await page.locator('#postal-code').fill(checkoutInfo.postalCode)
		await page.locator('[data-test="continue"]').click()

		await expect(page).toHaveURL(
			'https://www.saucedemo.com/checkout-step-two.html',
		)
		await expect(page.locator('.title')).toHaveText('Checkout: Overview')

		await page.locator('[data-test="finish"]').click()

		await expect(page).toHaveURL(
			'https://www.saucedemo.com/checkout-complete.html',
		)
		await expect(page.locator('.title')).toHaveText('Checkout: Complete!')
		await expect(page.getByText('THANK YOU FOR YOUR ORDER')).toBeVisible()
	})
})
