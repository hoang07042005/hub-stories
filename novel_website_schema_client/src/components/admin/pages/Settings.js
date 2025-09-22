import React, { useState, useEffect } from 'react';
import './Settings.css';

function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Profile settings
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    fullName: '',
    phone: '',
    avatar: '',
    bio: ''
  });

  // Security settings
  const [securityData, setSecurityData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: false
  });

  // System settings
  const [systemData, setSystemData] = useState({
    siteName: 'Truyện Online',
    siteDescription: 'Nền tảng đọc truyện trực tuyến hàng đầu Việt Nam',
    maintenanceMode: false,
    allowRegistration: true,
    autoApproveStories: false,
    moderateComments: true,
    ratingSystem: true,
    maxFileSize: 5,
    emailNotifications: true,
    adminEmail: 'admin@example.com',
    senderName: 'Truyện Online Admin',
    sessionTime: 1440,
    maxLoginAttempts: 5,
    forbiddenKeywords: ''
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = () => {
    const username = localStorage.getItem('adminUsername') || localStorage.getItem('username') || '';
    const email = localStorage.getItem('adminEmail') || localStorage.getItem('email') || '';
    const avatar = localStorage.getItem('adminAvatar') || localStorage.getItem('avatar') || '';
    
    setProfileData({
      username,
      email,
      fullName: '',
      phone: '',
      avatar,
      bio: ''
    });
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update localStorage
      if (profileData.username) localStorage.setItem('adminUsername', profileData.username);
      if (profileData.email) localStorage.setItem('adminEmail', profileData.email);
      if (profileData.avatar) localStorage.setItem('adminAvatar', profileData.avatar);
      
      showMessage('success', '🎉 Cập nhật thông tin cá nhân thành công!');
    } catch (error) {
      showMessage('error', '❌ Có lỗi xảy ra khi cập nhật thông tin!');
    } finally {
      setLoading(false);
    }
  };

  const handleSecuritySubmit = async (e) => {
    e.preventDefault();
    
    if (securityData.newPassword !== securityData.confirmPassword) {
      showMessage('error', '❌ Mật khẩu mới và xác nhận mật khẩu không khớp!');
      return;
    }
    
    if (securityData.newPassword.length < 6) {
      showMessage('error', '❌ Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }
    
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      showMessage('success', '🔒 Cập nhật mật khẩu thành công!');
      setSecurityData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        twoFactorEnabled: securityData.twoFactorEnabled
      });
    } catch (error) {
      showMessage('error', '❌ Có lỗi xảy ra khi cập nhật mật khẩu!');
    } finally {
      setLoading(false);
    }
  };

  const handleSystemSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      showMessage('success', '⚙️ Cập nhật cài đặt hệ thống thành công!');
    } catch (error) {
      showMessage('error', '❌ Có lỗi xảy ra khi cập nhật cài đặt hệ thống!');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData({ ...profileData, avatar: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Thông tin cá nhân', icon: 'bi-person' },
    { id: 'system', label: 'Cài đặt hệ thống', icon: 'bi-gear' },
    { id: 'content', label: 'Quản lý nội dung', icon: 'bi-file-text' },
    { id: 'notifications', label: 'Thông báo', icon: 'bi-bell' },
    { id: 'security', label: 'Bảo mật', icon: 'bi-shield-lock' }
  ];

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1 className="settings-title">
          <i className="bi bi-gear"></i>
          Cài đặt
        </h1>
        <p className="settings-subtitle">Quản lý cài đặt tài khoản và hệ thống</p>
      </div>

      {message.text && (
        <div className={`settings-message ${message.type}`}>
          <i className={`bi ${message.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'}`}></i>
          {message.text}
        </div>
      )}

      <div className="settings-content">
        <div className="settings-sidebar">
          <nav className="settings-nav">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <i className={`bi ${tab.icon}`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="settings-main">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="settings-tab">
              <div className="settings-tab-header">
                <h2>Thông tin cá nhân</h2>
                <p>Cập nhật thông tin cá nhân của bạn</p>
              </div>

              <form onSubmit={handleProfileSubmit} className="settings-form">
                <div className="settings-form-group">
                  <label className="settings-label">Ảnh đại diện</label>
                  <div className="settings-avatar-upload">
                    <div className="settings-avatar-preview">
                      {profileData.avatar ? (
                        <img src={profileData.avatar} alt="Avatar" />
                      ) : (
                        <i className="bi bi-person-fill"></i>
                      )}
                    </div>
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="settings-file-input"
                    />
                    <label htmlFor="avatar-upload" className="settings-file-label">
                      <i className="bi bi-camera"></i>
                      Thay đổi ảnh
                    </label>
                  </div>
                </div>

                <div className="settings-form-row">
                  <div className="settings-form-group">
                    <label className="settings-label">Tên đăng nhập</label>
                    <input
                      type="text"
                      value={profileData.username}
                      onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                      className="settings-input"
                      required
                    />
                  </div>
                  <div className="settings-form-group">
                    <label className="settings-label">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="settings-input"
                      required
                    />
                  </div>
                </div>

                <div className="settings-form-row">
                  <div className="settings-form-group">
                    <label className="settings-label">Họ và tên</label>
                    <input
                      type="text"
                      value={profileData.fullName}
                      onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                      className="settings-input"
                    />
                  </div>
                  <div className="settings-form-group">
                    <label className="settings-label">Số điện thoại</label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="settings-input"
                    />
                  </div>
                </div>

                <div className="settings-form-group">
                  <label className="settings-label">Giới thiệu bản thân</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    className="settings-textarea"
                    rows="4"
                    placeholder="Viết một vài dòng về bản thân..."
                  ></textarea>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="settings-btn settings-btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="bi bi-hourglass-split"></i>
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check"></i>
                        Lưu thay đổi
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="settings-tab">
              <div className="settings-tab-header">
                <h2>Bảo mật tài khoản</h2>
                <p>Quản lý mật khẩu và bảo mật tài khoản cá nhân</p>
              </div>

              <form onSubmit={handleSecuritySubmit} className="settings-form">
                <div className="settings-section">
                  <h3 className="settings-section-title">Thay đổi mật khẩu</h3>
                  
                  <div className="settings-form-group">
                    <label className="settings-label">Mật khẩu hiện tại</label>
                    <input
                      type="password"
                      value={securityData.currentPassword}
                      onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                      className="settings-input"
                      required
                    />
                  </div>

                  <div className="settings-form-row">
                    <div className="settings-form-group">
                      <label className="settings-label">Mật khẩu mới</label>
                      <input
                        type="password"
                        value={securityData.newPassword}
                        onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                        className="settings-input"
                        required
                      />
                    </div>
                    <div className="settings-form-group">
                      <label className="settings-label">Xác nhận mật khẩu mới</label>
                      <input
                        type="password"
                        value={securityData.confirmPassword}
                        onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                        className="settings-input"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-section">
                  <h3 className="settings-section-title">Xác thực 2 yếu tố</h3>
                  
                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Bật xác thực 2 yếu tố (2FA)</label>
                        <p className="settings-toggle-description">Tăng cường bảo mật bằng mã xác thực từ ứng dụng di động</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={securityData.twoFactorEnabled}
                          onChange={(e) => setSecurityData({ ...securityData, twoFactorEnabled: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="settings-btn settings-btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="bi bi-hourglass-split"></i>
                        Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-shield-check"></i>
                        Cập nhật bảo mật
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* System Tab */}
          {activeTab === 'system' && (
            <div className="settings-tab">
              <div className="settings-tab-header">
                <h2>Cài đặt hệ thống</h2>
                <p>Quản lý các cài đặt chung của website truyện</p>
              </div>

              <form onSubmit={handleSystemSubmit} className="settings-form">
                <div className="settings-section">
                  <h3 className="settings-section-title">Thông tin website</h3>
                  
                  <div className="settings-form-row">
                    <div className="settings-form-group">
                      <label className="settings-label">Tên website</label>
                      <input
                        type="text"
                        value={systemData.siteName}
                        onChange={(e) => setSystemData({ ...systemData, siteName: e.target.value })}
                        className="settings-input"
                        placeholder="Tên website truyện"
                      />
                    </div>
                    <div className="settings-form-group">
                      <label className="settings-label">Mô tả website</label>
                      <input
                        type="text"
                        value={systemData.siteDescription}
                        onChange={(e) => setSystemData({ ...systemData, siteDescription: e.target.value })}
                        className="settings-input"
                        placeholder="Mô tả ngắn về website"
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-section">
                  <h3 className="settings-section-title">Cài đặt chung</h3>
                  
                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Chế độ bảo trì</label>
                        <p className="settings-toggle-description">Tạm thời tắt website để bảo trì hệ thống</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.maintenanceMode}
                          onChange={(e) => setSystemData({ ...systemData, maintenanceMode: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Cho phép đăng ký</label>
                        <p className="settings-toggle-description">Người dùng mới có thể đăng ký tài khoản</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.allowRegistration}
                          onChange={(e) => setSystemData({ ...systemData, allowRegistration: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="settings-btn settings-btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="bi bi-hourglass-split"></i>
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check"></i>
                        Lưu cài đặt
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="settings-tab">
              <div className="settings-tab-header">
                <h2>Quản lý nội dung</h2>
                <p>Cài đặt các quy tắc và chính sách nội dung</p>
              </div>

              <form onSubmit={handleSystemSubmit} className="settings-form">
                <div className="settings-section">
                  <h3 className="settings-section-title">Duyệt nội dung</h3>
                  
                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Tự động duyệt truyện</label>
                        <p className="settings-toggle-description">Truyện mới sẽ được tự động phê duyệt và hiển thị</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.autoApproveStories}
                          onChange={(e) => setSystemData({ ...systemData, autoApproveStories: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Kiểm duyệt bình luận</label>
                        <p className="settings-toggle-description">Bình luận cần được duyệt trước khi hiển thị công khai</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.moderateComments}
                          onChange={(e) => setSystemData({ ...systemData, moderateComments: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="settings-section">
                  <h3 className="settings-section-title">Tính năng nội dung</h3>
                  
                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Hệ thống đánh giá</label>
                        <p className="settings-toggle-description">Cho phép người dùng đánh giá và bình luận truyện</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.ratingSystem}
                          onChange={(e) => setSystemData({ ...systemData, ratingSystem: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  <div className="settings-form-group">
                    <label className="settings-label">Kích thước file tối đa (MB)</label>
                    <input
                      type="number"
                      value={systemData.maxFileSize}
                      onChange={(e) => setSystemData({ ...systemData, maxFileSize: parseInt(e.target.value) })}
                      className="settings-input"
                      min="1"
                      max="100"
                      placeholder="Kích thước file upload tối đa"
                    />
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="settings-btn settings-btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="bi bi-hourglass-split"></i>
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check"></i>
                        Lưu cài đặt
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="settings-tab">
              <div className="settings-tab-header">
                <h2>Thông báo</h2>
                <p>Cài đặt hệ thống thông báo và email</p>
              </div>

              <form onSubmit={handleSystemSubmit} className="settings-form">
                <div className="settings-section">
                  <h3 className="settings-section-title">Cài đặt email</h3>
                  
                  <div className="settings-form-group">
                    <div className="settings-toggle-group">
                      <div className="settings-toggle-info">
                        <label className="settings-toggle-label">Bật thông báo email</label>
                        <p className="settings-toggle-description">Gửi thông báo qua email cho quản trị viên</p>
                      </div>
                      <label className="settings-toggle">
                        <input
                          type="checkbox"
                          checked={systemData.emailNotifications}
                          onChange={(e) => setSystemData({ ...systemData, emailNotifications: e.target.checked })}
                        />
                        <span className="settings-toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  <div className="settings-form-row">
                    <div className="settings-form-group">
                      <label className="settings-label">Email quản trị</label>
                      <input
                        type="email"
                        value={systemData.adminEmail}
                        onChange={(e) => setSystemData({ ...systemData, adminEmail: e.target.value })}
                        className="settings-input"
                        placeholder="admin@example.com"
                      />
                    </div>
                    <div className="settings-form-group">
                      <label className="settings-label">Tên người gửi</label>
                      <input
                        type="text"
                        value={systemData.senderName}
                        onChange={(e) => setSystemData({ ...systemData, senderName: e.target.value })}
                        className="settings-input"
                        placeholder="Tên hiển thị khi gửi email"
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="settings-btn settings-btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="bi bi-hourglass-split"></i>
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check"></i>
                        Lưu cài đặt
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Settings;
