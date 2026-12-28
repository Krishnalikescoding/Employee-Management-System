CREATE DATABASE IF NOT EXISTS employee_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE employee_management;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  email         VARCHAR(255)      NOT NULL,
  password      VARCHAR(255)      NOT NULL COMMENT 'bcrypt hash',
  first_name    VARCHAR(100)      NOT NULL,
  last_name     VARCHAR(100)      NULL,
  phone_number  VARCHAR(30)       NULL,
  designation   VARCHAR(100)      NULL,
  joining_date  DATE              NULL,
  role          ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
  is_active     TINYINT(1)        NOT NULL DEFAULT 1,
  created_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB;
