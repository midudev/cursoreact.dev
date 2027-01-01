import { afterEach, test, expect, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import App from './App'
import { translate } from './services/translate'

vi.mock('./services/translate', () => ({ translate: vi.fn(async () => 'Hello world') }))

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

test('translates the latest text after the debounce', async () => {
  vi.useFakeTimers()
  const app = render(<App />)
  const [from, to] = app.getAllByRole('combobox')
  fireEvent.change(from, { target: { value: 'es' } })
  fireEvent.change(to, { target: { value: 'en' } })
  const input = app.getByPlaceholderText('Introducir texto')
  fireEvent.change(input, { target: { value: 'Hola' } })
  act(() => { vi.advanceTimersByTime(200) })
  fireEvent.change(input, { target: { value: 'Hola mundo' } })
  act(() => { vi.advanceTimersByTime(299) })
  expect(translate).not.toHaveBeenCalled()
  await act(async () => { vi.advanceTimersByTime(1) })
  expect(translate).toHaveBeenCalledTimes(1)
  expect(translate).toHaveBeenCalledWith({ fromLanguage: 'es', toLanguage: 'en', text: 'Hola mundo' })
  expect(app.getByDisplayValue('Hello world')).toBeTruthy()
})
