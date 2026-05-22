package com.tletle7102.markdownnote.config;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class EncryptionUtilTest {

    private final EncryptionUtil util = new EncryptionUtil(
            "test-secret-key-that-is-long-enough-for-aes-gcm-derivation");

    @Test
    void encrypt_then_decrypt_returns_original() {
        String plain = "ghp_secret_personal_access_token_value_12345";
        String cipher = util.encrypt(plain);
        assertThat(cipher).isNotEqualTo(plain);
        assertThat(util.decrypt(cipher)).isEqualTo(plain);
    }

    @Test
    void encrypt_same_plaintext_produces_different_ciphertext() {
        String plain = "same-input";
        String c1 = util.encrypt(plain);
        String c2 = util.encrypt(plain);
        assertThat(c1).isNotEqualTo(c2);
        assertThat(util.decrypt(c1)).isEqualTo(plain);
        assertThat(util.decrypt(c2)).isEqualTo(plain);
    }

    @Test
    void encrypt_null_returns_null() {
        assertThat(util.encrypt(null)).isNull();
        assertThat(util.decrypt(null)).isNull();
    }

    @Test
    void decrypt_tampered_ciphertext_throws() {
        String cipher = util.encrypt("payload");
        String tampered = cipher.substring(0, cipher.length() - 4) + "AAAA";
        assertThatThrownBy(() -> util.decrypt(tampered))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void encrypt_handles_korean_and_long_input() {
        String plain = "한글 토큰 테스트 ".repeat(50);
        assertThat(util.decrypt(util.encrypt(plain))).isEqualTo(plain);
    }
}
