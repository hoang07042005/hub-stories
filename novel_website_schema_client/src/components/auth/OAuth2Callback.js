import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './OAuth2Callback.css';

const OAuth2Callback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // States
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [userData, setUserData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const processOAuth2Callback = async () => {
      try {
        // Lấy parameters từ URL
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const savedState = localStorage.getItem('googleOAuthState');

        console.log('🔍 OAuth2 Callback - Processing...');
        console.log('📝 Code:', code);
        console.log('🔐 State:', state);
        console.log('💾 Saved State:', savedState);

        // Validate parameters
        if (!code || !state || state !== savedState) {
          throw new Error('OAuth2 callback parameters không hợp lệ');
        }

        // Xóa state đã lưu
        localStorage.removeItem('googleOAuthState');

        console.log('📡 Gọi backend API...');

        // Gọi backend để xử lý OAuth2 callback
        const response = await axios.post('http://localhost:8080/api/auth/google/callback', {
          code: code,
          redirectUri: 'http://localhost:3000/oauth2/callback'
        });

        console.log('✅ Backend response:', response.data);

        const authData = response.data;

        // Validate response data
        if (!authData || !authData.accessToken || !authData.username || !authData.email) {
          throw new Error('Dữ liệu xác thực không đầy đủ từ server');
        }

        // Lưu thông tin user vào localStorage
        const userInfo = {
          token: authData.accessToken,
          username: authData.username,
          email: authData.email,
          userId: authData.userId,
          role: authData.role,
          avatar: authData.avatar
        };

        // Lưu vào localStorage
        Object.entries(userInfo).forEach(([key, value]) => {
          if (value) {
            localStorage.setItem(key, value);
          }
        });

        // Nếu là admin, lưu thêm admin info
        if (authData.role === 'ADMIN') {
          localStorage.setItem('adminToken', authData.accessToken);
          localStorage.setItem('adminUsername', authData.username);
          localStorage.setItem('adminEmail', authData.email);
          localStorage.setItem('adminRole', authData.role);
          localStorage.setItem('adminId', authData.userId);
          // Chỉ lưu avatar nếu có giá trị
          if (authData.avatar) {
            localStorage.setItem('adminAvatar', authData.avatar);
          }
        }

        console.log('💾 User data saved to localStorage');
        console.log('👤 User role:', authData.role);

        // Set success state
        setUserData(userInfo);
        setIsSuccess(true);
        setIsLoading(false);

        // Start countdown
        startCountdown(authData.role);

      } catch (error) {
        console.error('❌ OAuth2 Callback Error:', error);
        
        let errorMsg = 'Đăng nhập Google thất bại';
        
        if (error.response) {
          // Backend error
          switch (error.response.status) {
            case 404:
              errorMsg = 'Backend endpoint không tồn tại';
              break;
            case 500:
              errorMsg = 'Lỗi server nội bộ';
              break;
            default:
              errorMsg = error.response.data || errorMsg;
          }
        } else if (error.code === 'ERR_NETWORK') {
          errorMsg = 'Không thể kết nối đến server';
        } else if (error.message) {
          errorMsg = error.message;
        }

        setErrorMessage(errorMsg);
        setIsError(true);
        setIsLoading(false);
      }
    };

    // Xử lý callback
    processOAuth2Callback();
  }, [searchParams]);

  const startCountdown = (userRole) => {
    let secondsLeft = 5;
    
    const countdownTimer = setInterval(() => {
      secondsLeft--;
      setCountdown(secondsLeft);
      
      if (secondsLeft <= 0) {
        clearInterval(countdownTimer);
        
        // Redirect dựa trên role và reload trang để cập nhật state
        if (userRole === 'ADMIN') {
          console.log('🚀 Redirecting to admin dashboard with page reload...');
          window.location.href = '/admin';
        } else {
          console.log('🚀 Redirecting to user dashboard with page reload...');
          window.location.href = '/';
        }
      }
    }, 1000);
  };

  const handleRetry = () => {
    setIsError(false);
    setIsLoading(true);
    setErrorMessage('');
    // Reload page để thử lại
    window.location.reload();
  };

  const handleManualRedirect = () => {
    if (userData?.role === 'ADMIN') {
      console.log('🚀 Manual redirect to admin dashboard with page reload...');
      window.location.href = '/admin';
    } else {
      console.log('🚀 Manual redirect to user dashboard with page reload...');
      window.location.href = '/';
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="oauth2-callback-container">
        <div className="oauth2-callback-card oauth2-callback-loading">
          <div className="oauth2-callback-icon">⏳</div>
          <h2 className="oauth2-callback-title">Đang xử lý đăng nhập...</h2>
          <p className="oauth2-callback-message">Vui lòng đợi trong giây lát</p>
          <div className="oauth2-callback-spinner"></div>
        </div>
      </div>
    );
  }

  // Success state
  if (isSuccess && userData) {
    return (
      <div className="oauth2-callback-container">
        <div className="oauth2-callback-card oauth2-callback-success">
          <div className="oauth2-callback-icon">✅</div>
          <h2 className="oauth2-callback-title">Đăng nhập thành công!</h2>
          <p className="oauth2-callback-message">
            Chào mừng <strong>{userData.username}</strong>!
          </p>
          <div className="oauth2-callback-countdown">
            <div className="oauth2-callback-countdown-spinner"></div>
            <p>Tự động chuyển hướng sau {countdown} giây...</p>
          </div>
          <button 
            className="oauth2-callback-btn oauth2-callback-btn-primary"
            onClick={handleManualRedirect}
          >
            Chuyển hướng ngay
          </button>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="oauth2-callback-container">
        <div className="oauth2-callback-card oauth2-callback-error">
          <div className="oauth2-callback-icon">❌</div>
          <h2 className="oauth2-callback-title">Đăng nhập thất bại</h2>
          <p className="oauth2-callback-message">{errorMessage}</p>
          <div className="oauth2-callback-actions">
            <button 
              className="oauth2-callback-btn oauth2-callback-btn-retry"
              onClick={handleRetry}
            >
              Thử lại
            </button>
            <button 
              className="oauth2-callback-btn oauth2-callback-btn-secondary"
              onClick={() => navigate('/login')}
            >
              Về trang đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default OAuth2Callback;
