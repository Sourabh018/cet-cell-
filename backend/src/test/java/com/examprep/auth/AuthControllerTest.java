package com.examprep.auth;

import com.examprep.auth.dto.AuthResponse;
import com.examprep.auth.dto.LoginRequest;
import com.examprep.auth.dto.LogoutRequest;
import com.examprep.auth.dto.RefreshRequest;
import com.examprep.auth.dto.RegisterRequest;
import com.examprep.common.GlobalExceptionHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * HTTP-level tests for /auth/* using standalone MockMvc (controller + GlobalExceptionHandler only).
 * No Spring context, no security filters, no database.
 * Security rules (401 without a token on protected URLs) need a full-context test with Postgres: later.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthControllerTest {

    @Mock AuthService authService;

    private MockMvc mvc;
    private final ObjectMapper json = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.standaloneSetup(new AuthController(authService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private String body(Object o) throws Exception {
        return json.writeValueAsString(o);
    }

    private static AuthResponse sampleResponse() {
        return AuthResponse.builder()
                .accessToken("access-1").refreshToken("refresh-1")
                .user(AuthResponse.UserInfo.builder()
                        .id("u1").name("Asha").email("asha@test.com").role("STUDENT").build())
                .build();
    }

    // ── Register ──

    @Test
    void register_ok_returnsTokensAndNeverThePassword() throws Exception {
        when(authService.register(any())).thenReturn(sampleResponse());

        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RegisterRequest("Asha", "asha@test.com", "secret123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("access-1"))
                .andExpect(jsonPath("$.refreshToken").value("refresh-1"))
                .andExpect(jsonPath("$.user.email").value("asha@test.com"))
                .andExpect(jsonPath("$.user.password").doesNotExist());
    }

    @Test
    void register_invalidFields_return400WithFieldMessages() throws Exception {
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RegisterRequest("", "not-an-email", "123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.details.name").value("Name is required"))
                .andExpect(jsonPath("$.details.email").value("Invalid email format"))
                .andExpect(jsonPath("$.details.password").value("Password must be at least 6 characters"));

        verify(authService, never()).register(any());
    }

    @Test
    void register_duplicateEmail_returns400WithMessage() throws Exception {
        when(authService.register(any())).thenThrow(new RuntimeException("Email already registered"));

        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RegisterRequest("Asha", "asha@test.com", "secret123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Email already registered"));
    }

    // ── Login ──

    @Test
    void login_ok_returnsTokens() throws Exception {
        when(authService.login(any())).thenReturn(sampleResponse());

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new LoginRequest("asha@test.com", "secret123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("access-1"));
    }

    @Test
    void login_wrongPassword_returns401WithGenericMessage() throws Exception {
        when(authService.login(any())).thenThrow(new BadCredentialsException("bad"));

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new LoginRequest("asha@test.com", "wrong"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
    }

    @Test
    void login_blankPassword_returns400() throws Exception {
        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new LoginRequest("asha@test.com", ""))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.password").value("Password is required"));

        verify(authService, never()).login(any());
    }

    @Test
    void login_badEmailFormat_returns400() throws Exception {
        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new LoginRequest("nope", "secret123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.email").value("Invalid email format"));
    }

    // ── Refresh / logout ──

    @Test
    void refresh_ok_returnsNewTokens() throws Exception {
        when(authService.refresh(any())).thenReturn(sampleResponse());

        mvc.perform(post("/auth/refresh").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RefreshRequest("refresh-1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.refreshToken").value("refresh-1"));
    }

    @Test
    void refresh_invalidToken_currentlyReturns400() throws Exception {
        // Pins CURRENT behaviour: every RuntimeException maps to 400. 401 would be more standard;
        // if you change GlobalExceptionHandler, update this test (and check the frontend interceptor).
        when(authService.refresh(any())).thenThrow(new RuntimeException("Invalid refresh token"));

        mvc.perform(post("/auth/refresh").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RefreshRequest("bad"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid refresh token"));
    }

    @Test
    void refresh_blankToken_returns400() throws Exception {
        mvc.perform(post("/auth/refresh").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new RefreshRequest(""))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.refreshToken").value("Refresh token is required"));
    }

    @Test
    void logout_ok_returnsMessage() throws Exception {
        mvc.perform(post("/auth/logout").contentType(MediaType.APPLICATION_JSON)
                        .content(body(new LogoutRequest("refresh-1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
    }
}