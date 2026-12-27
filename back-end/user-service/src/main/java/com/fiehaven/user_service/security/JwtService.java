package com.fiehaven.user_service.security;

import io.jsonwebtoken.Jwts;

import org.springframework.stereotype.Service;

import java.security.PrivateKey;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.security.KeyFactory;
import java.security.spec.PKCS8EncodedKeySpec;


@Service
public class JwtService {

    private final PrivateKey privateKey;
    @Value("${security.jwt.expiration}")
        private long expiration;


public JwtService(
        @Value("${security.jwt.private-key-path}") String privateKeyPath
) throws Exception {

    String pem = Files.readString(Path.of(privateKeyPath));

    String keyContent = pem
            .replace("-----BEGIN PRIVATE KEY-----", "")
            .replace("-----END PRIVATE KEY-----", "")
            .replaceAll("\\s", "");

    byte[] keyBytes = Base64.getDecoder().decode(keyContent);

    PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(keyBytes);

    KeyFactory keyFactory = KeyFactory.getInstance("RSA");

    this.privateKey = keyFactory.generatePrivate(keySpec);
}

        public String generateToken(UUID userId, String role) {

    Instant now = Instant.now();

    return Jwts.builder()
            .subject(userId.toString())
            .claim("role", role)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusMillis(expiration)))
            .signWith(privateKey)
            .compact();
}




}