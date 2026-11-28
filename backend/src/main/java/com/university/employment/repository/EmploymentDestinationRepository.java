package com.university.employment.repository;
import com.university.employment.entity.EmploymentDestination;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface EmploymentDestinationRepository extends JpaRepository<EmploymentDestination,Long> {
 List<EmploymentDestination> findByStatus(String status);
}
