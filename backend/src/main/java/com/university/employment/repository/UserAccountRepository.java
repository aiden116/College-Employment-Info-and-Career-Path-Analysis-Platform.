package com.university.employment.repository;

import com.university.employment.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByUsername(String username);

    List<UserAccount> findAllByOrderByIdAsc();

    boolean existsByUsername(String username);

    boolean existsByUsernameAndIdNot(String username, Long id);
}
