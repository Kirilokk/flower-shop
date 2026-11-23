import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FormField from './FormField'
import Input from './Input'

function renderField(error?: string) {
  render(
    <FormField label="Пароль" error={error}>
      {(field) => <Input {...field} />}
    </FormField>,
  )
}

describe('FormField', () => {
  it('links the label to the field', () => {
    renderField()

    expect(screen.getByLabelText('Пароль')).toBeInstanceOf(HTMLInputElement)
  })

  it('does not mark the field invalid when there is no error', () => {
    renderField()

    expect(screen.getByLabelText('Пароль')).toBeValid()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the error and links it to the field', () => {
    renderField('Невірний пароль')

    const input = screen.getByLabelText('Пароль')
    expect(input).toBeInvalid()
    expect(screen.getByRole('alert')).toHaveTextContent('Невірний пароль')
    expect(input).toHaveAccessibleDescription('Невірний пароль')
  })
})
