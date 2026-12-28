import { expect, test } from './fixtures'
import { emailsFrom } from './support/inbox'

const address = () => `visitor${crypto.randomUUID().slice(0, 8)}@firm.test`

test.beforeEach(async ({ page }) => {
  await page.goto('/#demo')
})

test('a demo request reaches the inbox', async ({ page }) => {
  const email = address()
  const form = page.getByRole('form', { name: 'Request a demo' })
  await form.getByLabel('Your name').fill('Sam Reed')
  await form.getByLabel('Work email').fill(email)
  await form.getByLabel('Firm').fill('Reed Law')
  await form.getByRole('checkbox', { name: 'New enquiries' }).check()
  await form.getByRole('checkbox', { name: 'Deposits' }).check()
  await form.getByRole('button', { name: 'Add a note' }).click()
  await expect(form.getByLabel('Anything we should know')).toBeFocused()
  await form.getByLabel('Anything we should know').fill('We use Clio')
  await form.getByRole('button', { name: 'Request a demo' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you. We have it.' })).toBeVisible()
  const [delivered, ...others] = await emailsFrom(email)
  expect(others).toEqual([])
  expect(delivered).toMatchObject({
    authorization: 'Bearer test',
    from: 'website@example.test',
    to: ['demos@example.test'],
    subject: 'Demo request from Reed Law',
  })
  expect(delivered?.text).toContain('Jobs: New enquiries, Deposits')
  expect(delivered?.text).toContain('We use Clio')
})

test.describe('when something is wrong', () => {
  test.use({ expectedErrors: /422|503/ })

  test('an empty form says what is missing', async ({ page }) => {
    const form = page.getByRole('form', { name: 'Request a demo' })
    await form.getByRole('button', { name: 'Request a demo' }).click()
    await expect(form.getByText('Please enter your name')).toBeVisible()
    await expect(form.getByText('Please enter the name of your firm')).toBeVisible()
    await expect(form.getByLabel('Your name')).toBeFocused()
  })

  test('an email outage is admitted and the text is kept', async ({ page }) => {
    const form = page.getByRole('form', { name: 'Request a demo' })
    await form.getByLabel('Your name').fill('Sam Reed')
    await form.getByLabel('Work email').fill(address())
    await form.getByLabel('Firm').fill('Outage LLP')
    await form.getByRole('button', { name: 'Request a demo' }).click()
    await expect(form.getByRole('alert')).toContainText('could not send')
    await expect(form.getByLabel('Your name')).toHaveValue('Sam Reed')
  })
})
