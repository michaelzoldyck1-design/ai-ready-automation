import {expect, test} from '@playwright/test'

const validPassword = 'secret_sauce'

const positiveUsers = [
	'standard_user',
	'problem_user',
	'performance_glitch_user',
	'error_user',
	'visual_user',
]

const errorLocator = '[data-test="error"]'

const negativeScenarios = [
	{
		name: 'locked_out_user',
		username: 'locked_out_user',
		password: validPassword,
		expectedMessage: 'Epic sadface: Sorry, this user has been locked out.',
	},
	{
		name: 'correct username + wrong password',
		username: 'standard_user',
		password: 'wrong_password',
		expectedMessage:
			'Epic sadface: Username and password do not match any user in this service',
	},
	{
		name: 'wrong username + correct password',
		username: 'wrong_user',
		password: validPassword,
		expectedMessage:
			'Epic sadface: Username and password do not match any user in this service',
	},
	{
		name: 'wrong username + wrong password',
		username: 'bad_user',
		password: 'bad_password',
		expectedMessage:
			'Epic sadface: Username and password do not match any user in this service',
	},
	{
		name: 'empty username + correct password',
		username: '',
		password: validPassword,
		expectedMessage: 'Epic sadface: Username is required',
	},
	{
		name: 'correct username + empty password',
		username: 'standard_user',
		password: '',
		expectedMessage: 'Epic sadface: Password is required',
	},
	{
		name: 'empty username + empty password',
		username: '',
		password: '',
		expectedMessage: 'Epic sadface: Username is required',
	},
]

async function login(page, username: string, password: string): Promise<void> {
	await page.goto('/')
	await page.locator('#user-name').fill(username)
	await page.locator('#password').fill(password)
	await page.locator('#login-button').click()
}

function getErrorLocator(page) {
	return page.locator(errorLocator)
}

test.describe('Positive login scenarios', () => {
	for (const username of positiveUsers) {
		test(`logs in successfully as ${username}`, async ({page}) => {
			await login(page, username, validPassword)

			await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html')
			await expect(page.locator('.title')).toHaveText('Products')
		})
	}
})

test.describe('Negative login scenarios', () => {
	for (const scenario of negativeScenarios) {
		test(`shows error for ${scenario.name}`, async ({page}) => {
			await login(page, scenario.username, scenario.password)

			await expect(getErrorLocator(page)).toHaveText(scenario.expectedMessage)
		})
	}
})
