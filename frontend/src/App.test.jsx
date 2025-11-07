import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App Component', () => {
  it('renders PontoFácil title', () => {
    render(<App />)
    const titleElement = screen.getByText(/PontoFácil ⏰/i)
    expect(titleElement).toBeInTheDocument()
  })

  it('renders functionality list', () => {
    render(<App />)
    const registroElement = screen.getByText(/Registro de ponto/i)
    expect(registroElement).toBeInTheDocument()
  })

  it('renders test API button', () => {
    render(<App />)
    const buttonElement = screen.getByText(/Testar Conexão com API/i)
    expect(buttonElement).toBeInTheDocument()
  })
})