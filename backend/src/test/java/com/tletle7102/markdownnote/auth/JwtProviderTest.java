package com.tletle7102.markdownnote.auth;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtProviderTest {

    private final JwtProvider provider = new JwtProvider(
            "test-jwt-secret-that-is-at-least-256-bits-long-for-hs256-algorithm");

    @Test
    void generated_token_validates() {
        String token = provider.generateAccessToken(1L, "alice");
        assertThat(provider.validateToken(token)).isTrue();
        assertThat(provider.getUserIdFromToken(token)).isEqualTo(1L);
    }

    @Test
    void malformed_token_does_not_validate() {
        assertThat(provider.validateToken("not.a.real.jwt")).isFalse();
        assertThat(provider.validateToken("")).isFalse();
    }

    @Test
    void token_signed_with_different_secret_fails() {
        JwtProvider other = new JwtProvider(
                "different-jwt-secret-that-is-also-at-least-256-bits-long-for-hs256");
        String token = other.generateAccessToken(42L, "bob");
        assertThat(provider.validateToken(token)).isFalse();
    }

    @Test
    void user_id_round_trips() {
        String token = provider.generateAccessToken(987654321L, "carol");
        assertThat(provider.getUserIdFromToken(token)).isEqualTo(987654321L);
    }
}
