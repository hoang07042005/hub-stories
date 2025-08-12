import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import GoogleSignIn from './GoogleSignIn';

import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockAxios = axios;

// Mock Google OAuth2
const mockGoogle = {
  accounts: {
    id: {
      initialize: jest.fn(),
      prompt: jest.fn()
    }
  }
};

global.window.google = mockGoogle;

describe('GoogleSignIn Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAxios.post.mockClear();
  });

  it('renders Google Sign-In button', () => {
    render(<GoogleSignIn onSuccess={jest.fn()} onError={jest.fn()} />);
    
    const button = screen.getByRole('button', { name: /google/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('social-btn', 'google-btn');
  });

  it('initializes Google OAuth2 on mount', () => {
    render(<GoogleSignIn onSuccess={jest.fn()} onError={jest.fn()} />);
    
    expect(mockGoogle.accounts.id.initialize).toHaveBeenCalledWith({
      client_id: 'your_google_client_id_here',
      callback: expect.any(Function),
      auto_select: false,
      cancel_on_tap_outside: true
    });
  });

  it('shows loading state when Google is not ready', () => {
    // Mock Google not ready
    global.window.google = undefined;
    
    render(<GoogleSignIn onSuccess={jest.fn()} onError={jest.fn()} />);
    
    const button = screen.getByRole('button', { name: /google/i });
    expect(button).toBeDisabled();
  });

  it('calls Google prompt when button is clicked', () => {
    render(<GoogleSignIn onSuccess={jest.fn()} onError={jest.fn()} />);
    
    const button = screen.getByRole('button', { name: /google/i });
    fireEvent.click(button);
    
    expect(mockGoogle.accounts.id.prompt).toHaveBeenCalled();
  });

  it('handles Google Sign-In success', async () => {
    const mockOnSuccess = jest.fn();
    const mockOnError = jest.fn();
    
    // Mock successful API response
    mockAxios.post.mockResolvedValueOnce({
      data: {
        accessToken: 'mock-token',
        username: 'testuser',
        email: 'test@example.com',
        userId: 1,
        role: 'USER',
        avatar: 'avatar.jpg'
      }
    });

    render(<GoogleSignIn onSuccess={mockOnSuccess} onError={mockOnError} />);
    
    // Simulate Google OAuth2 callback
    const button = screen.getByRole('button', { name: /google/i });
    const callback = mockGoogle.accounts.id.initialize.mock.calls[0][0].callback;
    
    // Mock Google response
    const mockResponse = {
      credential: 'mock-credential'
    };
    
    await callback(mockResponse);
    
    await waitFor(() => {
      expect(mockAxios.post).toHaveBeenCalledWith(
        'http://localhost:8080/api/auth/google',
        expect.objectContaining({
          idToken: 'mock-credential',
          accessToken: 'mock-credential'
        })
      );
    });
    
    expect(mockOnSuccess).toHaveBeenCalledWith({
      accessToken: 'mock-token',
      username: 'testuser',
      email: 'test@example.com',
      userId: 1,
      role: 'USER',
      avatar: 'avatar.jpg'
    });
  });

  it('handles Google Sign-In error', async () => {
    const mockOnSuccess = jest.fn();
    const mockOnError = jest.fn();
    
    // Mock API error
    mockAxios.post.mockRejectedValueOnce({
      response: { data: 'Authentication failed' }
    });

    render(<GoogleSignIn onSuccess={mockOnSuccess} onError={mockOnError} />);
    
    // Simulate Google OAuth2 callback
    const button = screen.getByRole('button', { name: /google/i });
    const callback = mockGoogle.accounts.id.initialize.mock.calls[0][0].callback;
    
    // Mock Google response
    const mockResponse = {
      credential: 'mock-credential'
    };
    
    await callback(mockResponse);
    
    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Authentication failed');
    });
    
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });

  it('handles network error', async () => {
    const mockOnSuccess = jest.fn();
    const mockOnError = jest.fn();
    
    // Mock network error
    mockAxios.post.mockRejectedValueOnce(new Error('Network error'));

    render(<GoogleSignIn onSuccess={mockOnSuccess} onError={mockOnError} />);
    
    // Simulate Google OAuth2 callback
    const button = screen.getByRole('button', { name: /google/i });
    const callback = mockGoogle.accounts.id.initialize.mock.calls[0][0].callback;
    
    // Mock Google response
    const mockResponse = {
      credential: 'mock-credential'
    };
    
    await callback(mockResponse);
    
    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Đăng nhập Google thất bại');
    });
    
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });
});
