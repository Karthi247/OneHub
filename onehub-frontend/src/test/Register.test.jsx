import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Register from '../pages/Register';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

describe('Register Component', () => {
  it('renders registration fields, guidance, and OAuth providers', () => {
    render(<BrowserRouter><ToastProvider><AuthProvider><Register /></AuthProvider></ToastProvider></BrowserRouter>);
    expect(screen.getByText('GET STARTED')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /create onehub account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password.*8 characters/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continue with github/i })).toBeInTheDocument();
  });
});
