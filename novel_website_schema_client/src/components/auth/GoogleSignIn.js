import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './GoogleSignIn.css';

const GoogleSignIn = ({ onSuccess, onError }) => {
  const [isLoading, setIsLoading] = useState(false);

  // Sử dụng OAuth2 redirect flow thay vì Google Sign-In API
  const handleGoogleSignIn = () => {
    setIsLoading(true);
    
    // Redirect đến Google OAuth2
    const clientId = 'your_google_client_id_here';
    const redirectUri = encodeURIComponent('http://localhost:3000/oauth2/callback');
    const scope = encodeURIComponent('openid profile email');
    const responseType = 'code';
    
    // Tạo state parameter để bảo mật
    const state = Math.random().toString(36).substring(7);
    localStorage.setItem('googleOAuthState', state);
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${redirectUri}&` +
      `scope=${scope}&` +
      `response_type=${responseType}&` +
      `state=${state}&` +
      `access_type=offline&` +
      `prompt=consent`;
    
    // Redirect đến Google
    window.location.href = googleAuthUrl;
  };

  return (
    <button 
      type="button" 
      className="social-btn google-btn"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
    >
      <i className="bi bi-google"></i>
      {isLoading ? 'Đang chuyển hướng...' : 'Google'}
    </button>
  );
};

export default GoogleSignIn;
