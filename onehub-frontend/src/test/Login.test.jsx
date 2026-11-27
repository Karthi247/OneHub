import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Login from '../pages/Login';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

const renderLogin = () => render(<BrowserRouter><ToastProvider><AuthProvider><Login /></AuthProvider></ToastProvider></BrowserRouter>);

describe('Login Component', () => {
  it('renders the reference login content and fields', () => {
    renderLogin();
    expect(screen.getByText('WELCOME BACK')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /sign in to onehub/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continue with google/i })).toHaveAttribute('href', expect.stringContaining('/oauth2/authorization/google'));
    expect(screen.getByRole('link', { name: /continue with github/i })).toHaveAttribute('href', expect.stringContaining('/oauth2/authorization/github'));
  });

  it('updates input values and toggles password visibility', () => {
    renderLogin();
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    fireEvent.change(emailInput, { target: { value: 'alice@onehub.com' } });
    fireEvent.change(passwordInput, { target: { value: 'Secret123!' } });
    expect(emailInput.value).toBe('alice@onehub.com');
    expect(passwordInput.value).toBe('Secret123!');
    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });
});
