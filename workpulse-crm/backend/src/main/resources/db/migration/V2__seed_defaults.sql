-- ============================================================================
-- ICONIC HUB WorkPulse CRM - Default Seed Data (Flyway V2)
-- ============================================================================

INSERT INTO system_settings (
    id,
    sod_deadline_time,
    eod_deadline_time,
    timezone,
    working_days,
    grace_period_minutes
) VALUES (
    1,
    '10:30:00',
    '18:30:00',
    'Asia/Kolkata',
    'MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY',
    0
);

INSERT INTO chat_groups (
    id,
    name,
    description,
    is_default
) VALUES (
    1,
    'ICONIC HUB Common',
    'Official company-wide group for all active ICONIC HUB members and Admin.',
    TRUE
);
