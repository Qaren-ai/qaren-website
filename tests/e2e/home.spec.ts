import { expect, test } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('each menu link brings its section into view', async ({ page, isMobile }) => {
  const menu = page.getByRole('navigation', { name: 'Main' })
  const sections = {
    'How it works': 'It works until it needs you, then it waits.',
    'What it does': 'Seven jobs, start to finish.',
    Connections: 'One payment. Every system up to date.',
    Control: 'You set how much it may do alone.',
    'Request a demo': 'Your turn.',
  }
  for (const [link, heading] of Object.entries(sections)) {
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
    await menu.getByRole('link', { name: link }).click()
    await expect(page.getByRole('heading', { name: heading })).toBeInViewport()
    if (isMobile) await expect(menu).toBeHidden()
  }
})

test('the sample run waits at each decision and finishes after both', async ({ page }) => {
  const run = page.getByRole('region', { name: 'Sample run' })
  const waitingAt = run.locator('[aria-current="step"]')
  await expect(waitingAt).toContainText('Take this client?')

  await run.getByRole('button', { name: 'Accept' }).click()
  await expect(run.getByRole('button', { name: 'Approve and send' })).toBeVisible()
  await expect(waitingAt).toContainText('Send this email?')

  await run.getByRole('button', { name: 'Approve and send' }).click()
  await expect(run.getByText('You made two decisions.')).toBeVisible({ timeout: 10_000 })
  await expect(waitingAt).toHaveCount(0)

  await run.getByRole('button', { name: 'Run it again' }).click()
  await expect(run.getByRole('button', { name: 'Decline' })).toBeVisible({ timeout: 10_000 })
  await run.getByRole('button', { name: 'Decline' }).click()
  await expect(run.getByText('drafts a kind refusal')).toBeVisible()
})

test('the sample run can be finished with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no Tab key')
  const run = page.getByRole('region', { name: 'Sample run' })
  await run.getByRole('button', { name: 'Accept' }).focus()
  await page.keyboard.press('Enter')
  const approve = run.getByRole('button', { name: 'Approve and send' })
  await expect(approve).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(run.getByLabel('Change the draft if you like')).toBeFocused()
})

test('the run keeps its size, so the page below never jumps', async ({ page }) => {
  const run = page.getByRole('region', { name: 'Sample run' })
  const height = async () => Math.round((await run.boundingBox())?.height ?? 0)
  const before = await height()
  await run.getByRole('button', { name: 'Accept' }).click()
  await expect(run.getByRole('button', { name: 'Approve and send' })).toBeVisible()
  expect(await height()).toBe(before)
  await run.getByRole('button', { name: 'Approve and send' }).click()
  await expect(run.getByText('You made two decisions.')).toBeVisible({ timeout: 10_000 })
  expect(await height()).toBe(before)
})

test('every job can be read without a click, and a picked one is ticked in the form', async ({
  page,
}) => {
  const jobs = page.locator('#jobs')
  for (const work of [
    'checks the name for conflicts',
    'fills in the retainer',
    'records it once',
  ]) {
    await expect(jobs.getByText(work)).toBeVisible()
  }
  const pick = jobs.getByRole('button', { name: 'Show me retainers' })
  await pick.click()
  await expect(pick).toHaveAttribute('aria-pressed', 'true')
  await expect(jobs.getByRole('status')).toHaveText('1 job picked')

  const inForm = page.getByRole('form').getByRole('checkbox', { name: 'Retainers' })
  await expect(inForm).toBeChecked()
  await inForm.focus()
  await page.keyboard.press('Space')
  await expect(pick).toHaveAttribute('aria-pressed', 'false')
})

test('leaving out a system leaves out its step', async ({ page }) => {
  const systems = page.locator('#systems')
  await systems.getByRole('switch', { name: 'Use Clio' }).click()
  await expect(systems.getByText('This step is left out')).toHaveCount(1)
  await expect(systems.getByRole('status')).toHaveText('Three systems updated')
  await expect(systems.getByRole('switch', { name: 'Use Outlook' })).toHaveCount(0)
})

test('the switches explain the choice, and locked ones stay locked', async ({ page }) => {
  const folder = page.getByRole('group', { name: 'Create a folder' })
  await folder.getByRole('radio', { name: 'Ask' }).check()
  await expect(folder.getByText('waits for a yes')).toBeVisible()

  const email = page.getByRole('group', { name: 'Send an email' })
  await expect(email.getByRole('radio', { name: 'Automatic' })).toBeDisabled()
  const remove = page.getByRole('group', { name: 'Delete anything' })
  await expect(remove.getByRole('radio', { name: 'Never' })).toBeChecked()
  await expect(remove.getByRole('radio', { name: 'Ask' })).toBeDisabled()
})

test('Escape closes the phone menu and returns to its button', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu button is for small screens')
  const toggle = page.getByRole('button', { name: 'Menu' })
  await toggle.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden()
  await expect(toggle).toBeFocused()
})
