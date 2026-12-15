package com.examprep.auth;

import com.examprep.auth.dto.AuthResponse;
import com.examprep.auth.dto.LoginRequest;
import com.examprep.auth.dto.LogoutRequest;
import com.examprep.auth.dto.RefreshRequest;
import com.examprep.auth.dto.RegisterRequest;
import com.examprep.user.Role;
import com.examprep.user.User;
import com.examprep.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Locks down register / login / refresh / logout behaviour of AuthService.
 * Pure unit tests: no Spring context, no database.
 * If auth behaviour changes later (e.g. email verification), update these tests on purpose.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceTest {

    private static final long REFRESH_MS = 7L * 24 * 60 * 60 * 1000;

    @Mock UserRepository userRepository;
    @Mock RefreshTokenRepository refreshTokenRepository;
    @Mock JwtService jwtService;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuthenticationManager authenticationManager;
    @InjectMocks AuthService authService;

    private User user;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(UUID.randomUUID())
                .email("asha@test.com")
                .name("Asha")
                .password("HASH")
                .role(Role.STUDENT)
                .enabled(true)
                .build();

        when(jwtService.generateAccessToken(any(), anyString(), anyString(), anyString())).thenReturn("access-1");
        when(jwtService.generateRefreshToken(any())).thenReturn("refresh-1");
        when(jwtService.getRefreshExpirationMs()).thenReturn(REFRESH_MS);
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));
        // the real repository assigns the UUID on save; do the same here
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
    }

    // ── Register ──

    @Test
    void register_savesStudentWithEncodedPassword_andReturnsTokens() {
        when(userRepository.existsByEmail("asha@test.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("ENCODED");

        AuthResponse response = authService.register(new RegisterRequest("Asha", "asha@test.com", "secret123"));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("ENCODED", saved.getValue().getPassword(), "password must be stored encoded");
        assertNotEquals("secret123", saved.getValue().getPassword());
        assertEquals(Role.STUDENT, saved.getValue().getRole(), "self-registration must never create ADMIN");
        assertTrue(saved.getValue().isEnabled());

        assertEquals("access-1", response.getAccessToken());
        assertEquals("refresh-1", response.getRefreshToken());
        assertEquals("asha@test.com", response.getUser().getEmail());
        assertEquals("STUDENT", response.getUser().getRole());
    }

    @Test
    void register_storesRefreshTokenThatIsNotRevokedAndExpiresInAboutSevenDays() {
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("ENCODED");

        authService.register(new RegisterRequest("Asha", "asha@test.com", "secret123"));

        ArgumentCaptor<RefreshToken> stored = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(stored.capture());
        assertEquals("refresh-1", stored.getValue().getToken());
        assertFalse(stored.getValue().isRevoked());
        assertTrue(stored.getValue().getExpiresAt().isAfter(LocalDateTime.now().plusDays(6)));
        assertTrue(stored.getValue().getExpiresAt().isBefore(LocalDateTime.now().plusDays(8)));
    }

    @Test
    void register_duplicateEmail_isRejected_andNothingIsSaved() {
        when(userRepository.existsByEmail("asha@test.com")).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> authService.register(new RegisterRequest("Asha", "asha@test.com", "secret123")));

        assertEquals("Email already registered", ex.getMessage());
        verify(userRepository, never()).save(any());
        verify(refreshTokenRepository, never()).save(any());
    }

    // ── Login ──

    @Test
    void login_withCorrectCredentials_returnsTokensForThatUser() {
        when(userRepository.findByEmail("asha@test.com")).thenReturn(Optional.of(user));

        AuthResponse response = authService.login(new LoginRequest("asha@test.com", "secret123"));

        verify(authenticationManager).authenticate(any());
        assertEquals("access-1", response.getAccessToken());
        assertEquals("refresh-1", response.getRefreshToken());
        assertEquals(user.getId().toString(), response.getUser().getId());
        assertEquals("Asha", response.getUser().getName());
    }

    @Test
    void login_withWrongPassword_throwsBadCredentials_andIssuesNoTokens() {
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad"));

        assertThrows(BadCredentialsException.class,
                () -> authService.login(new LoginRequest("asha@test.com", "wrong")));

        verify(userRepository, never()).findByEmail(anyString());
        verify(refreshTokenRepository, never()).save(any());
    }

    // ── Refresh ──

    private RefreshToken storedToken(String token, LocalDateTime expiresAt) {
        return RefreshToken.builder().token(token).user(user).expiresAt(expiresAt).revoked(false).build();
    }

    @Test
    void refresh_withValidToken_revokesOldAndIssuesNewPair() {
        RefreshToken old = storedToken("old-refresh", LocalDateTime.now().plusDays(1));
        when(refreshTokenRepository.findByTokenAndRevokedFalse("old-refresh")).thenReturn(Optional.of(old));

        AuthResponse response = authService.refresh(new RefreshRequest("old-refresh"));

        assertTrue(old.isRevoked(), "old refresh token must be revoked (rotation)");
        assertEquals("access-1", response.getAccessToken());
        assertEquals("refresh-1", response.getRefreshToken());

        ArgumentCaptor<RefreshToken> saves = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository, times(2)).save(saves.capture());
        List<RefreshToken> all = saves.getAllValues();
        assertEquals("old-refresh", all.get(0).getToken());
        assertEquals("refresh-1", all.get(1).getToken());
        assertFalse(all.get(1).isRevoked());
    }

    @Test
    void refresh_withUnknownOrRevokedToken_isRejected() {
        when(refreshTokenRepository.findByTokenAndRevokedFalse("nope")).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> authService.refresh(new RefreshRequest("nope")));

        assertEquals("Invalid refresh token", ex.getMessage());
        verify(refreshTokenRepository, never()).save(any());
    }

    @Test
    void refresh_withExpiredToken_revokesItAndFails() {
        RefreshToken expired = storedToken("expired", LocalDateTime.now().minusMinutes(1));
        when(refreshTokenRepository.findByTokenAndRevokedFalse("expired")).thenReturn(Optional.of(expired));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> authService.refresh(new RefreshRequest("expired")));

        assertEquals("Refresh token expired", ex.getMessage());
        assertTrue(expired.isRevoked());
        verify(jwtService, never()).generateAccessToken(any(), anyString(), anyString(), anyString());
    }

    // ── Logout ──

    @Test
    void logout_revokesTheToken() {
        RefreshToken token = storedToken("to-revoke", LocalDateTime.now().plusDays(1));
        when(refreshTokenRepository.findByTokenAndRevokedFalse("to-revoke")).thenReturn(Optional.of(token));

        authService.logout(new LogoutRequest("to-revoke"));

        assertTrue(token.isRevoked());
        verify(refreshTokenRepository).save(token);
    }

    @Test
    void logout_withUnknownToken_isANoOp() {
        when(refreshTokenRepository.findByTokenAndRevokedFalse("unknown")).thenReturn(Optional.empty());

        authService.logout(new LogoutRequest("unknown"));

        verify(refreshTokenRepository, never()).save(any());
    }
}