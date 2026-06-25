package com.academiacrm.service;

import com.academiacrm.dto.AuthResponse;
import com.academiacrm.dto.LoginRequest;
import com.academiacrm.dto.RegisterRequest;
import com.academiacrm.model.User;
import com.academiacrm.repository.UserRepository;
import com.academiacrm.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public Optional<AuthResponse> login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent() && passwordEncoder.matches(request.getPassword(), userOpt.get().getPassword())) {
            User user = userOpt.get();
            String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

            AuthResponse.UserDto userDto = AuthResponse.UserDto.builder()
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .build();

            return Optional.of(AuthResponse.builder().token(token).user(userDto).build());
        }
        return Optional.empty();
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("User with this email already exists.");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();

        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole());

        AuthResponse.UserDto userDto = AuthResponse.UserDto.builder()
                .name(saved.getName())
                .email(saved.getEmail())
                .role(saved.getRole())
                .build();

        return AuthResponse.builder().token(token).user(userDto).build();
    }
}
