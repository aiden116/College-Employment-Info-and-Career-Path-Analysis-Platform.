package com.university.employment.repository;

import com.university.employment.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    @Query("select s from Student s where " +
            "(:q is null or :q = '' or lower(s.name) like lower(concat('%', :q, '%')) " +
            "or s.studentNo like concat('%', :q, '%') or lower(s.major) like lower(concat('%', :q, '%')) " +
            "or lower(s.college) like lower(concat('%', :q, '%')) or lower(s.className) like lower(concat('%', :q, '%'))) " +
            "and (:college is null or :college = '' or s.college = :college) " +
            "and (:year is null or s.graduationYear = :year) " +
            "order by s.graduationYear desc, s.id desc")
    List<Student> search(@Param("q") String q,
                         @Param("college") String college,
                         @Param("year") Integer year);

    long countByGraduationYear(Integer graduationYear);

    boolean existsByStudentNo(String studentNo);

    boolean existsByStudentNoAndIdNot(String studentNo, Long id);
}
