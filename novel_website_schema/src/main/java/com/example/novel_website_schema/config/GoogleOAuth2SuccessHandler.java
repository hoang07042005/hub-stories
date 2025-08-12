package com.example.novel_website_schema.config;

import com.example.novel_website_schema.dto.AuthResponse;
import com.example.novel_website_schema.dto.GoogleAuthRequest;
import com.example.novel_website_schema.service.GoogleOAuth2Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

@Component
public class GoogleOAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private GoogleOAuth2Service googleOAuth2Service;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                     Authentication authentication) throws IOException, ServletException {
        
        if (authentication instanceof OAuth2AuthenticationToken) {
            OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
            Map<String, Object> attributes = oauth2User.getAttributes();
            
            // Tạo GoogleAuthRequest từ OAuth2 user attributes
            GoogleAuthRequest googleAuthRequest = new GoogleAuthRequest();
            googleAuthRequest.setEmail((String) attributes.get("email"));
            googleAuthRequest.setName((String) attributes.get("name"));
            googleAuthRequest.setPicture((String) attributes.get("picture"));
            
            // Xác thực user thông qua GoogleOAuth2Service
            AuthResponse authResponse = googleOAuth2Service.authenticateGoogleUser(googleAuthRequest);
            
            // Trả về response thành công
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write(objectMapper.writeValueAsString(authResponse));
            response.setStatus(HttpServletResponse.SC_OK);
        } else {
            super.onAuthenticationSuccess(request, response, authentication);
        }
    }
}
