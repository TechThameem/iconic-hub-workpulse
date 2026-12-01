package com.workpulse;

import com.workpulse.repository.ChatGroupRepository;
import com.workpulse.repository.SystemSettingsRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class SchemaValidationTest {

    @Autowired
    private SystemSettingsRepository systemSettingsRepository;

    @Autowired
    private ChatGroupRepository chatGroupRepository;

    @Test
    void flywayAndHibernateSchemaValidateAndSeedDefaults() {
        assertThat(systemSettingsRepository.findById(1L)).isPresent();
        assertThat(chatGroupRepository.findByIsDefaultTrue()).isPresent();
    }
}
