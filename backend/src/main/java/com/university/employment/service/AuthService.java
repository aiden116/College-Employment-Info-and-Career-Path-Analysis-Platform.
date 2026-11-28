package com.university.employment.service;

import com.university.employment.entity.UserAccount;
import com.university.employment.repository.UserAccountRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();
    private static final long TOKEN_HOURS = 8;

    public AuthService(UserAccountRepository users) {
        this.users = users;
    }

    public Map<String, Object> login(String username, String password) {
        UserAccount user = users.findByUsername(username == null ? "" : username.trim())
                .orElseThrow(() -> new BadCredentialsException("账号或密码错误"));

        if (!"启用".equals(user.getStatus())) {
            throw new BadCredentialsException("该账号已被停用，请联系管理员");
        }
        if (password == null || !encoder.matches(password, user.getPasswordHash())) {
            throw new BadCredentialsException("账号或密码错误");
        }

        String token = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
        sessions.put(token, new Session(user.getUsername(), Instant.now().plusSeconds(TOKEN_HOURS * 3600)));

        user.setLastLoginAt(LocalDateTime.now());
        users.save(user);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("token", token);
        result.put("user", toUserMap(user));
        return result;
    }

    public Map<String, Object> currentUser(String token) {
        Session session = sessions.get(token);
        if (session == null || session.expiresAt.isBefore(Instant.now())) {
            sessions.remove(token);
            return null;
        }
        return users.findByUsername(session.username)
                .filter(user -> "启用".equals(user.getStatus()))
                .map(this::toUserMap)
                .orElse(null);
    }

    public boolean isValid(String token) {
        return currentUser(token) != null;
    }

    public void logout(String token) {
        sessions.remove(token);
    }

    public void invalidateUser(String username) {
        sessions.entrySet().removeIf(entry -> username.equals(entry.getValue().username));
    }

    public Map<String, Object> toUserMap(UserAccount user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", user.getId());
        map.put("username", user.getUsername());
        map.put("name", user.getName());
        map.put("role", user.getRole());
        map.put("college", user.getCollege());
        return map;
    }

    private static class Session {
        private final String username;
        private final Instant expiresAt;

        private Session(String username, Instant expiresAt) {
            this.username = username;
            this.expiresAt = expiresAt;
        }
    }
}
