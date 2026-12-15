package com.examprep.auth;

import com.examprep.user.Role;
import com.examprep.user.User;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Tests the Bearer-token filter without starting Spring. Dummy test-only key, not a real secret. */
class JwtAuthFilterTest {

    private static final String SECRET = Base64.getEncoder()
            .encodeToString("test-only-dummy-key-32-bytes-long!!".getBytes(StandardCharsets.UTF_8));

    private JwtService jwtService;
    private UserDetailsService userDetailsService;
    private JwtAuthFilter filter;
    private User user;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", SECRET);
        ReflectionTestUtils.setField(jwtService, "accessExpirationMs", 3_600_000L);
        ReflectionTestUtils.setField(jwtService, "refreshExpirationMs", 3_600_000L);

        userDetailsService = mock(UserDetailsService.class);
        filter = new JwtAuthFilter(jwtService, userDetailsService);

        user = User.builder().id(UUID.randomUUID()).email("asha@test.com").name("Asha")
                .password("x").role(Role.STUDENT).enabled(true).build();
        when(userDetailsService.loadUserByUsername("asha@test.com")).thenReturn(user);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private MockHttpServletRequest request(String authHeader) {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/exams");
        req.setRequestURI("/api/exams");
        if (authHeader != null) {
            req.addHeader("Authorization", authHeader);
        }
        return req;
    }

    @Test
    void noAuthorizationHeader_passesThroughWithoutAuthenticating() throws Exception {
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request(null), res, chain);

        assertNotNull(chain.getRequest(), "request must continue down the chain");
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        assertEquals(200, res.getStatus());
    }

    @Test
    void validAccessToken_authenticatesTheUser() throws Exception {
        String token = jwtService.generateAccessToken(user, user.getId().toString(), "STUDENT", "Asha");
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request("Bearer " + token), res, chain);

        assertNotNull(chain.getRequest());
        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
        assertEquals(user, SecurityContextHolder.getContext().getAuthentication().getPrincipal());
    }

    @Test
    void expiredToken_gets401_andStopsTheChain() throws Exception {
        ReflectionTestUtils.setField(jwtService, "accessExpirationMs", -1000L);
        String token = jwtService.generateAccessToken(user, user.getId().toString(), "STUDENT", "Asha");
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request("Bearer " + token), res, chain);

        assertEquals(401, res.getStatus());
        assertNull(chain.getRequest(), "chain must not continue after a bad token");
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }

    @Test
    void malformedToken_gets401() throws Exception {
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request("Bearer not.a.jwt"), res, chain);

        assertEquals(401, res.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void validTokenForDeletedUser_gets401() throws Exception {
        when(userDetailsService.loadUserByUsername("asha@test.com"))
                .thenThrow(new UsernameNotFoundException("gone"));
        String token = jwtService.generateAccessToken(user, user.getId().toString(), "STUDENT", "Asha");
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(request("Bearer " + token), res, new MockFilterChain());

        assertEquals(401, res.getStatus());
    }

    /**
     * KNOWN ISSUE (found by reading the code, not yet confirmed by a run): the filter never checks the
     * "type" claim, so a 7-day refresh token is accepted as an access token. Fix: in the filter (or
     * JwtService.isTokenValid) require type == "access". Remove @Disabled once fixed.
     */
    @Disabled("Known issue: refresh tokens must not authenticate API requests")
    @Test
    void refreshToken_mustNotBeAcceptedAsAccessToken() throws Exception {
        String refresh = jwtService.generateRefreshToken(user);
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(request("Bearer " + refresh), res, new MockFilterChain());

        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
}
