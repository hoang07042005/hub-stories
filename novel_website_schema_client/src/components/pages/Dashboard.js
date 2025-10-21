import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../pages/Dashboard.css';

function toBase64Unicode(str) {
  return window.btoa(unescape(encodeURIComponent(str)));
}

function Dashboard() {
  const [featuredStories, setFeaturedStories] = useState([]);
  const [latestUpdates, setLatestUpdates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [user, setUser] = useState(null);
  
  // Pagination states for latest updates
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [updatesLoading, setUpdatesLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedStories();
    fetchLatestUpdates(0);
    fetchCategories();
    
    // Lấy thông tin user từ localStorage
    const username = localStorage.getItem('username');
    const email = localStorage.getItem('email');
    const avatar = localStorage.getItem('avatar');
    if (username || email) {
      setUser({ username, email, avatar });
    }
    
    setLoading(false);
  }, []);

  // Refresh user data when authentication status changes
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const username = localStorage.getItem('username');
      const email = localStorage.getItem('email');
      const avatar = localStorage.getItem('avatar');
      if (username || email) {
        setUser({ username, email, avatar });
      }
    } else {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfileDropdown && !event.target.closest('.profile-dropdown')) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileDropdown]);

  const fetchFeaturedStories = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/stories/popular?limit=6');
      const data = await response.json();
      setFeaturedStories(data);
    } catch (error) {
      console.error('Error fetching featured stories:', error);
    }
  };

  const fetchLatestUpdates = async (page = 0) => {
    setUpdatesLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/api/stories/latest?page=${page}&size=6`);
      const data = await response.json();
      
      if (data.content) {
        // If API returns paginated response
        setLatestUpdates(data.content);
        setTotalPages(data.totalPages || 1);
        setTotalElements(data.totalElements || data.content.length);
      } else if (Array.isArray(data)) {
        // If API returns simple array - simulate pagination
        const itemsPerPage = 6;
        const startIndex = page * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedData = data.slice(startIndex, endIndex);
        
        setLatestUpdates(paginatedData);
        setTotalPages(Math.ceil(data.length / itemsPerPage));
        setTotalElements(data.length);
      } else {
        // Fallback - create mock data for testing
        const mockData = [
          { id: 1, title: 'Truyện 1', author: 'Tác giả 1', coverImage: null, categories: ['Fantasy'] },
          { id: 2, title: 'Truyện 2', author: 'Tác giả 2', coverImage: null, categories: ['Action'] },
          { id: 3, title: 'Truyện 3', author: 'Tác giả 3', coverImage: null, categories: ['Romance'] },
          { id: 4, title: 'Truyện 4', author: 'Tác giả 4', coverImage: null, categories: ['Mystery'] },
          { id: 5, title: 'Truyện 5', author: 'Tác giả 5', coverImage: null, categories: ['Sci-fi'] },
          { id: 6, title: 'Truyện 6', author: 'Tác giả 6', coverImage: null, categories: ['Drama'] },
          { id: 7, title: 'Truyện 7', author: 'Tác giả 7', coverImage: null, categories: ['Comedy'] },
          { id: 8, title: 'Truyện 8', author: 'Tác giả 8', coverImage: null, categories: ['Horror'] },
          { id: 9, title: 'Truyện 9', author: 'Tác giả 9', coverImage: null, categories: ['History'] },
          { id: 10, title: 'Truyện 10', author: 'Tác giả 10', coverImage: null, categories: ['Urban'] },
          { id: 11, title: 'Truyện 11', author: 'Tác giả 11', coverImage: null, categories: ['Fantasy'] },
          { id: 12, title: 'Truyện 12', author: 'Tác giả 12', coverImage: null, categories: ['Action'] },
        ];
        
        const itemsPerPage = 6;
        const startIndex = page * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedData = mockData.slice(startIndex, endIndex);
        
        setLatestUpdates(paginatedData);
        setTotalPages(Math.ceil(mockData.length / itemsPerPage));
        setTotalElements(mockData.length);
      }
    } catch (error) {
      console.error('Error fetching latest updates:', error);
      
      // Create mock data even on error for testing
      const mockData = [
        { id: 1, title: 'Truyện 1', author: 'Tác giả 1', coverImage: null, categories: ['Fantasy'] },
        { id: 2, title: 'Truyện 2', author: 'Tác giả 2', coverImage: null, categories: ['Action'] },
        { id: 3, title: 'Truyện 3', author: 'Tác giả 3', coverImage: null, categories: ['Romance'] },
        { id: 4, title: 'Truyện 4', author: 'Tác giả 4', coverImage: null, categories: ['Mystery'] },
        { id: 5, title: 'Truyện 5', author: 'Tác giả 5', coverImage: null, categories: ['Sci-fi'] },
        { id: 6, title: 'Truyện 6', author: 'Tác giả 6', coverImage: null, categories: ['Drama'] },
        { id: 7, title: 'Truyện 7', author: 'Tác giả 7', coverImage: null, categories: ['Comedy'] },
        { id: 8, title: 'Truyện 8', author: 'Tác giả 8', coverImage: null, categories: ['Horror'] },
        { id: 9, title: 'Truyện 9', author: 'Tác giả 9', coverImage: null, categories: ['History'] },
        { id: 10, title: 'Truyện 10', author: 'Tác giả 10', coverImage: null, categories: ['Urban'] },
        { id: 11, title: 'Truyện 11', author: 'Tác giả 11', coverImage: null, categories: ['Fantasy'] },
        { id: 12, title: 'Truyện 12', author: 'Tác giả 12', coverImage: null, categories: ['Action'] },
      ];
      
      const itemsPerPage = 6;
      const startIndex = page * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedData = mockData.slice(startIndex, endIndex);
      
      setLatestUpdates(paginatedData);
      setTotalPages(Math.ceil(mockData.length / itemsPerPage));
      setTotalElements(mockData.length);
    } finally {
      setUpdatesLoading(false);
    }
  };

  // Map tên thể loại (không dấu, thường) sang class màu và icon
  const CATEGORY_STYLE_MAP = [
    { keys: ['tien-hiep', 'fantasy'], color: 'purple-blue', icon: 'bi-stars', description: 'Thế giới phép thuật và phiêu lưu' },
    { keys: ['kiem-hiep', 'action'], color: 'orange-red', icon: 'bi-lightning-fill', description: 'Hành động kịch tính và mạo hiểm' },
    { keys: ['do-thi', 'urban'], color: 'grey-blue', icon: 'bi-building', description: 'Cuộc sống hiện đại đô thị' },
    { keys: ['huyen-huyen', 'mystery'], color: 'pink-red', icon: 'bi-search', description: 'Những bí ẩn cần được giải mã' },
    { keys: ['vo-ng-du', 'game'], color: 'blue', icon: 'bi-controller', description: 'Thế giới game và ảo ảnh' },
    { keys: ['khoa-huyen', 'sci-fi'], color: 'dark-grey', icon: 'bi-rocket', description: 'Khoa học viễn tưởng, tương lai' },
    { keys: ['lang-man', 'romance', 'tinh-cam'], color: 'pink-red', icon: 'bi-heart-fill', description: 'Tình yêu ngọt ngào và lãng mạn' },
    { keys: ['hai-huoc', 'comedy'], color: 'yellow', icon: 'bi-emoji-laughing', description: 'Hài hước và vui nhộn' },
    { keys: ['kinh-di', 'horror'], color: 'dark-red', icon: 'bi-ghost', description: 'Những câu chuyện kinh dị rùng rợn' },
    { keys: ['lich-su', 'history'], color: 'purple-blue', icon: 'bi-clock-history', description: 'Truyện lịch sử và cổ đại' },
    { keys: ['trinh-tham', 'detective'], color: 'pink-red', icon: 'bi-search', description: 'Trinh thám, phá án' },
    { keys: ['drama'], color: 'orange-red', icon: 'bi-chat-left-text', description: 'Câu chuyện cuộc sống đầy cảm xúc' },
  ];
  function toKey(str) {
    return str
      .normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function getCategoryStyle(name) {
    const key = toKey(name);
    for (const style of CATEGORY_STYLE_MAP) {
      if (style.keys.includes(key)) return style;
    }
    return { color: 'purple-blue', icon: 'bi-book', description: 'Thể loại truyện đa dạng' };
  }

  // Sửa fetchCategories để lấy động từ API mới
  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/categories/with-count');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('avatar');
    setUser(null);
    navigate('/login');
  };

  const toggleProfileDropdown = () => {
    setShowProfileDropdown(!showProfileDropdown);
  };

  const handleProfileClick = (action) => {
    setShowProfileDropdown(false);
    if (action === 'login') {
      navigate('/login');
    } else if (action === 'register') {
      navigate('/register');
    } else if (action === 'logout') {
      handleLogout();
    }
  };

  const handleStoryClick = (storyId) => {
    navigate(`/stories/${storyId}`);
  };

  const handleStartReading = () => {
    navigate('/stories');
  };

  const handleHotStories = () => {
    navigate('/stories');
  };

  const handleCategoryPage = () => {
    navigate('/categories');
  };

  const handleBackFromCategoryPage = () => {
    navigate('/');
  };

  const handleCategoryStoryClick = (storyId) => {
    navigate(`/stories/${storyId}`);
  };

  // Pagination handlers
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
      fetchLatestUpdates(newPage);
    }
  };

  const handlePrevPage = () => {
    handlePageChange(currentPage - 1);
  };

  const handleNextPage = () => {
    handlePageChange(currentPage + 1);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Đang tải...</div>
      </div>
    );
  }



  return (
    <div className="dashboard-container">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="magical-orbs">
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>
            <div className="orb orb-4"></div>
          </div>
          <div className="light-particles"></div>
        </div>
        
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="title-part-1">Khám phá</span>
            <span className="title-part-2">Thế giới truyện</span>
          </h1>
          <p className="hero-description">
            Hàng ngàn câu chuyện hấp dẫn đang chờ bạn khám phá. Từ tiểu thuyết lãng mạn đến phiêu lưu kỳ ảo, tất cả đều có tại đây.
          </p>
          <div className="hero-buttons">
            <button onClick={handleStartReading} className="hero-btn primary">
              Bắt đầu đọc ngay
            </button>
            <button onClick={handleHotStories} className="hero-btn secondary">
              Truyện hot nhất
            </button>
          </div>
        </div>
      </section>

      {/* Featured Stories Section */}
      <section className="featured-section">
        <div className="section-header">
          <h2>Truyện nổi bật</h2>
          <p>Những câu chuyện được yêu thích nhất</p>
        </div>
        
        <div className="featured-grid">
          {featuredStories
            .sort((a, b) => (b.views || 0) - (a.views || 0))
            .slice(0, 3)
            .map((story, index) => (
            <div key={story.id} className="story-card" onClick={() => handleStoryClick(story.id)}>
              <div className="card-cover">
                <div className="card-header-overlay">
                  <span className="genre-tag bg-purple-600">{story.categories?.[0] || 'Fantasy'}</span>
                  <span className="rating bg-purple-600">★ {story.averageRating ? story.averageRating.toFixed(1) : '0.0'}</span>
                </div>
                <img 
                  src={story.coverImage || `https://via.placeholder.com/300x400?text=${encodeURIComponent(story.title)}`} 
                  alt={story.title}
                  onError={(e) => {
                    const svgString = `
                      <svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
                        <rect width="300" height="400" fill="#667eea"/>
                        <text x="150" y="200" font-family="Arial" font-size="24" fill="white" text-anchor="middle">${story.title}</text>
                      </svg>
                    `;
                    e.target.src = `data:image/svg+xml;base64,${toBase64Unicode(svgString)}`;
                  }}
                />
              </div>
              <div className="card-content">
                <h3 className="card-title">{story.title}</h3>
                <p className="card-author">Tác giả: {story.author || 'Tác giả'}</p>
                <p className="card-description">
                  {story.description?.substring(0, 80) || 'Một câu chuyện hấp dẫn đang chờ bạn khám phá...'}...
                </p>
                <div className="card-stats">
                  <span className="stat">
                    <i className="bi bi-file-earmark-text"></i> {story.chapterCount || 0} chương
                  </span>
                  <span className="stat">
                    <i className="bi bi-star-fill"></i> {story.averageRating ? story.averageRating.toFixed(1) : '0.0'} ({story.ratingCount || 0})
                  </span>
                  <span className="stat">
                    <i className="bi bi-eye"></i> {story.viewCount ? (story.viewCount > 1000 ? (story.viewCount/1000).toFixed(1) + 'K' : story.viewCount) : (story.views ? (story.views/1000).toFixed(1) + 'K' : '0')}
                  </span>
                </div>
                <button className="read-btn">Đọc ngay</button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="view-all-stories-container">
          <button className="view-all-stories-btn" onClick={handleStartReading}>
            Xem tất cả truyện →
          </button>
        </div>
      </section>

      {/* Popular Genres Section */}
      <section className="genres-section">
        <div className="section-header">
          <h2>Thể loại phổ biến</h2>
          <p>Khám phá các thể loại truyện được yêu thích</p>
        </div>
        <div className="genres-grid">
          {categories.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#666' }}>
              Đang tải thể loại...
            </div>
          ) : (
            categories.slice(0, 6).map((category) => {
              const style = getCategoryStyle(category.name);
              return (
                <div key={category.id} className={`genre-card ${style.color}`}>
                  <div className="genre-icon"><i className={`bi ${style.icon}`}></i></div>
                  <h3 className="genre-name">{category.name}</h3>
                  <p className="genre-description">{category.description ?? style.description}</p>
                  <span className="genre-count">{category.storyCount ?? 0} truyện</span>
                </div>
              );
            })
          )}
        </div>
        <div className="view-all-container">
          <button className="view-all-btn" onClick={handleCategoryPage}>
            Xem tất cả thể loại →
          </button>
        </div>
      </section>

      {/* Latest Updates Section */}
      <div className="updates-container">
        <section className="updates-section">
          <div className="section-header">
            <div className="section-header-left">
              <h2>Cập nhật mới nhất</h2>
              <p>Những chương mới vừa được cập nhật</p>
            </div>
            {/* <div className="section-header-right">
              <button className="view-all-link" onClick={handleStartReading}>Xem tất cả →</button>
            </div> */}
          </div>
          
          <div className="updates-grid">
            {updatesLoading ? (
              <div style={{gridColumn: '1/-1', textAlign: 'center', color: '#888', fontSize: '1.1rem', padding: '2rem'}}>
                Đang tải cập nhật mới...
              </div>
            ) : latestUpdates.length > 0 ? (
              latestUpdates.map((story, index) => (
                <div key={story.id} className="update-card" onClick={() => handleStoryClick(story.id)}>
                  <div className="update-cover">
                    <img 
                      src={story.coverImage || `https://via.placeholder.com/150x200?text=${encodeURIComponent(story.title)}`} 
                      alt={story.title}
                    />
                  </div>
                  <div className="update-content">
                    <span className="category-tag">
                      {story.categories?.[0] || 'Action'}
                    </span>
                    <h3 className="update-title">{story.title}</h3>
                    <p className="update-author">Tác giả: {story.author || 'Tác giả'}</p>
                    <p className="update-chapter">{story.lastChapterTitle || 'Chương mới'}</p>
                    <div className="update-stats">
                      <span className="update-stat">
                        <i className="bi bi-star-fill"></i> {story.averageRating ? story.averageRating.toFixed(1) : '0.0'}
                      </span>
                      <span className="update-stat">
                        <i className="bi bi-heart-fill"></i> {story.likeCount || 0}
                      </span>
                      <span className="update-stat">
                        <i className="bi bi-eye"></i> {story.viewCount ? (story.viewCount > 1000 ? (story.viewCount/1000).toFixed(1) + 'K' : story.viewCount) : (story.views ? (story.views/1000).toFixed(1) + 'K' : '0')}
                      </span>
                    </div>
                    <span className="update-time">
                      <i className="bi bi-clock"></i> {index + 1} phút trước
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{gridColumn: '1/-1', textAlign: 'center', color: '#888', fontSize: '1.1rem', padding: '2rem'}}>
                Không có cập nhật mới
              </div>
            )}
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Hiển thị {currentPage * 6 + 1}-{Math.min((currentPage + 1) * 6, totalElements)} trong {totalElements} truyện
              </div>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn prev-btn" 
                  onClick={handlePrevPage}
                  disabled={currentPage === 0 || updatesLoading}
                >
                  <i className="bi bi-chevron-left"></i>
                  Trước
                </button>
                
                <div className="pagination-numbers">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i;
                    } else if (currentPage < 3) {
                      pageNum = i;
                    } else if (currentPage >= totalPages - 3) {
                      pageNum = totalPages - 5 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => handlePageChange(pageNum)}
                        disabled={updatesLoading}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                </div>
                
                <button 
                  className="pagination-btn next-btn" 
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages - 1 || updatesLoading}
                >
                  Sau
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard; 



