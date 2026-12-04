import { DataTypes, Sequelize } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.createTable("refresh_tokens", {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    authenticatable_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    authenticatable_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    token_hash: { type: DataTypes.CHAR(64), allowNull: false, unique: true },
    family_id: { type: DataTypes.CHAR(36), allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    revoked_at: { type: DataTypes.DATE, allowNull: true },
    user_agent: { type: DataTypes.STRING(255), allowNull: true },
    ip: { type: DataTypes.STRING(45), allowNull: true },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
  });

  await queryInterface.addIndex("refresh_tokens", ["family_id"], {
    name: "client_refresh_tokens_family_idx",
  });
  await queryInterface.addIndex("refresh_tokens", ["expires_at"], {
    name: "client_refresh_tokens_expires_idx",
  });
  await queryInterface.addIndex(
    "refresh_tokens",
    ["authenticatable_type", "authenticatable_id"],
    { name: "refresh_tokens_owner_idx" },
  );
}

export async function down(queryInterface) {
  await queryInterface.dropTable("refresh_tokens");
}
