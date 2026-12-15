package com.examprep.auth;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;
import java.util.UUID;
@Service
public class JwtService {
    @Value("${app.jwt.secret}")
    private String secretKey;
    @Value("${app.jwt.expiration-ms}")
    private long accessExpirationMs;
    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;
    // ── Token generation ──
    public String generateAccessToken(UserDetails userDetails, String userId, String role, String name) {
        return buildToken(
                Map.of("userId", userId, "role", role, "name", name, "type", "access"),
                userDetails.getUsername(),
                accessExpirationMs
        );
    }
    public String generateRefreshToken(UserDetails userDetails) {
        return buildToken(
                Map.of("type", "refresh"),
                userDetails.getUsername(),
                refreshExpirationMs
        );
    }
    private String buildToken(Map<String, ?> extraClaims, String subject, long expirationMs) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .claims(extraClaims)
                .id(UUID.randomUUID().toString())
                .subject(subject)
                .issuedAt(new Date(now))
                .expiration(new Date(now + expirationMs))
                .signWith(getSigningKey())
                .compact();
    }
    // ── Token validation ──
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
    }
    public boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }
    // ── Claim extraction ──
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }
    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }
    public String extractClaim(String token, String claimName) {
        return extractAllClaims(token).get(claimName, String.class);
    }
    public <T> T extractClaim(String token, Function<Claims, T> resolver) {
        return resolver.apply(extractAllClaims(token));
    }
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
    // ── Helpers ──
    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }
    public long getAccessExpirationMs() {
        return accessExpirationMs;
    }
    public long getRefreshExpirationMs() {
        return refreshExpirationMs;
    }
}