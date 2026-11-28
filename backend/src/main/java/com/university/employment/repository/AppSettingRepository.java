package com.university.employment.repository;

import com.university.employment.entity.AppSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppSettingRepository extends JpaRepository<AppSetting, String> {
    List<AppSetting> findAllByOrderByKeyAsc();
}
