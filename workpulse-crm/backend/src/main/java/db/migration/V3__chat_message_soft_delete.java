package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

public class V3__chat_message_soft_delete extends BaseJavaMigration {

    @Override
    public void migrate(Context context) throws Exception {
        Connection connection = context.getConnection();

        if (!columnExists(connection, "is_deleted")) {
            try (Statement statement = connection.createStatement()) {
                statement.executeUpdate(
                    "ALTER TABLE chat_messages ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE"
                );
            }
        }

        if (!columnExists(connection, "deleted_at")) {
            try (Statement statement = connection.createStatement()) {
                statement.executeUpdate(
                    "ALTER TABLE chat_messages ADD COLUMN deleted_at TIMESTAMP(6) NULL DEFAULT NULL"
                );
            }
        }
    }

    private boolean columnExists(Connection connection, String columnName)
            throws Exception {

        String sql = "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS "
                   + "WHERE TABLE_SCHEMA = DATABASE() "
                   + "AND TABLE_NAME = 'chat_messages' "
                   + "AND COLUMN_NAME = ?";

        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, columnName);

            try (ResultSet result = statement.executeQuery()) {
                return result.next() && result.getInt(1) > 0;
            }
        }
    }
}
