package com.example.Geowhisper.respository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.Geowhisper.entity.User;
import java.util.*;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    List<User> findByUsernameContainingIgnoreCase(String username);
}
