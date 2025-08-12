package com.example.novel_website_schema.service;

import com.example.novel_website_schema.dto.AuthResponse;
import com.example.novel_website_schema.dto.GoogleAuthRequest;
import com.example.novel_website_schema.entity.User;
import com.example.novel_website_schema.entity.Token;
import com.example.novel_website_schema.repository.UserRepository;
import com.example.novel_website_schema.repository.TokenRepository;
import com.example.novel_website_schema.entity.Activity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;

@Service
public class GoogleOAuth2Service {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private TokenRepository tokenRepository;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private ActivityService activityService;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;
    
    @Value("${spring.security.oauth2.client.registration.google.client-secret}")
    private String googleClientSecret;

    public AuthResponse authenticateGoogleUser(GoogleAuthRequest request) {
        // Kiểm tra xem user đã tồn tại chưa
        Optional<User> existingUser = userRepository.findByEmail(request.getEmail());
        
        User user;
        if (existingUser.isPresent()) {
            // User đã tồn tại, cập nhật thông tin nếu cần
            user = existingUser.get();
            if (user.getAuthProvider() == User.AuthProvider.LOCAL) {
                // Nếu user đã đăng ký bằng email/password, liên kết với Google
                user.setAuthProvider(User.AuthProvider.GOOGLE);
                user.setProviderId(request.getAccessToken());
                user.setEmailVerified(true);
                if (request.getPicture() != null) {
                    user.setAvatar(request.getPicture());
                }
                user = userRepository.save(user);
            }
        } else {
            // Tạo user mới từ Google
            user = new User();
            user.setEmail(request.getEmail());
            user.setUsername(generateUsernameFromEmail(request.getEmail()));
            user.setPasswordHash(passwordEncoder.encode(generateRandomPassword()));
            user.setAuthProvider(User.AuthProvider.GOOGLE);
            user.setProviderId(request.getAccessToken());
            user.setEmailVerified(true);
            user.setRole(User.Role.USER);
            if (request.getPicture() != null) {
                user.setAvatar(request.getPicture());
            }
            user = userRepository.save(user);
            
            // Log user registration activity
            activityService.logActivity(
                Activity.ActivityType.USER_REGISTRATION,
                "Người dùng mới đăng ký qua Google: " + request.getEmail(),
                user.getId()
            );
        }
        
        // Sinh JWT token
        String jwt = jwtUtil.generateToken(user);
        
        // Lưu token
        Token token = new Token();
        token.setUserId(user.getId());
        token.setToken(jwt);
        token.setType(Token.TokenType.ACCESS);
        token.setExpiresAt(LocalDateTime.now().plusDays(1));
        token.setRevoked(false);
        tokenRepository.save(token);
        
        // Trả về AuthResponse
        return new AuthResponse(jwt, user.getId(), user.getUsername(), 
                              user.getEmail(), user.getAvatar(), user.getRole().name());
    }
    
    private String generateUsernameFromEmail(String email) {
        String baseUsername = email.substring(0, email.indexOf('@'));
        String username = baseUsername;
        int counter = 1;
        
        while (userRepository.findByUsername(username).isPresent()) {
            username = baseUsername + counter;
            counter++;
        }
        
        return username;
    }
    
    private String generateRandomPassword() {
        return "GOOGLE_" + System.currentTimeMillis() + "_" + Math.random();
    }
    
    public AuthResponse handleOAuth2Callback(String code, String redirectUri) {
        try {
            // Exchange authorization code for access token
            String accessToken = exchangeCodeForToken(code, redirectUri);
            
            // Get user info from Google
            Map<String, Object> userInfo = getUserInfoFromGoogle(accessToken);
            
            // Create GoogleAuthRequest from user info
            GoogleAuthRequest request = new GoogleAuthRequest();
            request.setAccessToken(accessToken);
            request.setEmail((String) userInfo.get("email"));
            request.setName((String) userInfo.get("name"));
            request.setPicture((String) userInfo.get("picture"));
            
            // Authenticate user
            return authenticateGoogleUser(request);
            
        } catch (Exception e) {
            throw new RuntimeException("OAuth2 callback xử lý thất bại: " + e.getMessage());
        }
    }
    
    private String exchangeCodeForToken(String code, String redirectUri) {
        String tokenUrl = "https://oauth2.googleapis.com/token";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        
        String requestBody = String.format(
            "client_id=%s&" +
            "client_secret=%s&" +
            "code=%s&" +
            "grant_type=authorization_code&" +
            "redirect_uri=%s",
            googleClientId,
            googleClientSecret,
            code,
            redirectUri
        );
        
        HttpEntity<String> request = new HttpEntity<>(requestBody, headers);
        
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(tokenUrl, request, Map.class);
            Map<String, Object> responseBody = response.getBody();
            
            if (responseBody != null && responseBody.containsKey("access_token")) {
                return (String) responseBody.get("access_token");
            } else {
                throw new RuntimeException("Không thể lấy access token từ Google");
            }
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi exchange code cho token: " + e.getMessage());
        }
    }
    
    private Map<String, Object> getUserInfoFromGoogle(String accessToken) {
        String userInfoUrl = "https://www.googleapis.com/oauth2/v2/userinfo";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        try {
            ResponseEntity<Map> response = restTemplate.exchange(
                userInfoUrl, 
                org.springframework.http.HttpMethod.GET, 
                request, 
                Map.class
            );
            
            return response.getBody();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lấy thông tin user từ Google: " + e.getMessage());
        }
    }
}
