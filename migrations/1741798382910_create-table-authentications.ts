import type { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable('authentications', {
    id: {
      type: 'VARCHAR(50)',
      primaryKey: true,
    },
    user_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    selector: {
      type: 'text',
      notNull: true,
      unique: true,
    },
    token: {
      type: 'text',
      notNull: true,
      unique: true,
    },
    device_info: {
      type: 'text',
      notNull: false,
    },
    ip_address: {
      type: 'varchar(45)',
      notNull: false,
    },
    is_revoked: {
      type: 'boolean',
      notNull: true,
      default: false,
    },
    expires_at: {
      type: 'timestamp',
      notNull: false,
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    }
  });
  pgm.createIndex('authentications', 'user_id');
  pgm.createIndex('authentications', 'token');
};

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropIndex('authentications', 'user_id');
  pgm.dropIndex('authentications', 'token');
  pgm.dropTable('authentications');
};
