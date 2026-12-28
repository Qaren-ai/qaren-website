// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DemoForm } from '@/components/demo-form'

const answer = vi.fn<typeof fetch>()

beforeEach(() => {
  answer.mockReset()
  vi.stubGlobal('fetch', answer)
})
afterEach(cleanup)

/** What the browser itself accepts, so the request leaves the page. */
const fill = async () => {
  await userEvent.type(screen.getByLabelText('Your name'), 'Sam Reed')
  await userEvent.type(screen.getByLabelText('Firm'), 'Reed Law')
  await userEvent.type(screen.getByLabelText('Work email'), 'sam@firm.test')
}
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Request a demo' }))

it('keeps what was typed when sending fails, so the visitor can try again', async () => {
  answer.mockRejectedValueOnce(new TypeError('offline'))
  render(<DemoForm />)
  await fill()
  await submit()
  expect((await screen.findByRole('alert')).textContent).toMatch(/try again/)
  expect(screen.getByLabelText<HTMLInputElement>('Your name').value).toBe('Sam Reed')
})

it('moves to the first field the server refused and ties the message to it', async () => {
  answer.mockResolvedValueOnce(Response.json({ fields: { email: 'Bad email' } }, { status: 422 }))
  render(<DemoForm />)
  await fill()
  await submit()
  const message = await screen.findByText('Bad email')
  const email = screen.getByLabelText('Work email')
  expect(document.activeElement).toBe(email)
  expect(email.getAttribute('aria-describedby')).toBe(message.id)
})

it('does not send twice when the button is pressed twice', async () => {
  answer.mockReturnValue(new Promise(() => {}))
  render(<DemoForm />)
  await fill()
  await submit()
  await userEvent.click(screen.getByRole('button', { name: 'Sending' }))
  expect(answer).toHaveBeenCalledTimes(1)
})

it('stays quiet while someone types, speaks when they leave, and stops once it is right', async () => {
  render(<DemoForm />)
  const email = screen.getByLabelText('Work email')
  await userEvent.type(email, 'sam@firm')
  expect(email.getAttribute('aria-invalid')).toBeNull()
  await userEvent.tab()
  await screen.findByText(/full email address/)
  expect(email.getAttribute('aria-invalid')).toBe('true')
  await userEvent.type(email, '.test')
  expect(email.getAttribute('aria-invalid')).toBeNull()
})

it('waits for a press to end before a message moves the button being pressed', async () => {
  render(<DemoForm />)
  await userEvent.type(screen.getByLabelText('Work email'), 'sam@firm')
  const user = userEvent.setup()
  await user.pointer({ keys: '[MouseLeft>]', target: screen.getByText('Add a note') })
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(screen.queryByText(/full email address/)).toBeNull()
  await user.pointer('[/MouseLeft]')
  expect(await screen.findByText(/full email address/)).toBeTruthy()
})
