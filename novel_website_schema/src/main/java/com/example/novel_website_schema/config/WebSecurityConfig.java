package com.example.novel_website_schema.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.OAuth2LoginAuthenticationFilter;


@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

    @Autowired
    private CorsConfigurationSource corsConfigurationSource;

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;
    
    @Autowired
    private ClientRegistrationRepository clientRegistrationRepository;
    
    @Autowired
    private GoogleOAuth2SuccessHandler googleOAuth2SuccessHandler;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .csrf(csrf -> csrf.disable())
            .oauth2Login(oauth2 -> oauth2
                .clientRegistrationRepository(clientRegistrationRepository)
                .successHandler(googleOAuth2SuccessHandler)
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("OPTIONS", "/**").permitAll() // Allow all OPTIONS requests for CORS preflight
                .requestMatchers("/api/admin/**").authenticated() // Admin endpoints require authentication
                .requestMatchers("/api/users/me").authenticated()
                .requestMatchers("/api/auth/change-password").authenticated()
                .requestMatchers("/api/auth/google").permitAll() // Allow Google OAuth2 endpoint
                .requestMatchers("/api/auth/google/callback").permitAll() // Allow Google OAuth2 callback endpoint
                .requestMatchers("/api/ratings/story/*/user").authenticated()
                .requestMatchers("/api/ratings/story/*").permitAll() // GET ratings list
                .requestMatchers("/api/ratings/**").authenticated()
                .requestMatchers("/api/likes/**").authenticated()
                .requestMatchers("/api/stories/**").permitAll()
                .requestMatchers("/api/chapters/admin/**").authenticated() // Admin chapter endpoints require authentication
                .requestMatchers("/api/chapters/**").permitAll()
                .requestMatchers("/api/categories/admin/**").authenticated() // Admin category endpoints require authentication
                .anyRequest().permitAll()
            );
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
} 