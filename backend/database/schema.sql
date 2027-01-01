-- Full database schema. Applied by `npm run db:setup`, which selects the database from DB_NAME.
-- Only creates missing tables; existing tables and data are left alone.

-- Admins and employees. is_active = 0 blocks login but keeps the person's records.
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

-- Work assigned to an employee. Deleting the employee also deletes their tasks.
CREATE TABLE IF NOT EXISTS tasks (
  id                   INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  task_code            VARCHAR(20)       NOT NULL,
  employee_id          INT UNSIGNED      NOT NULL,
  assigned_by_id       INT UNSIGNED      NULL,
  title                VARCHAR(255)      NOT NULL,
  description          TEXT              NOT NULL,
  due_date             DATE              NOT NULL,
  due_time             TIME              NULL,
  estimated_completion VARCHAR(50)       NULL COMMENT 'e.g. 2 hours, 3 days',
  category             VARCHAR(50)       NOT NULL,
  priority             ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
  status               ENUM('todo', 'in_progress', 'review', 'completed', 'failed') NOT NULL DEFAULT 'todo',
  tag                  ENUM('pickup', 'servicing', 'hardware_issue', 'software_issue', 'other') NOT NULL,
  custom_tag           VARCHAR(100)      NULL,
  remind_at            DATETIME          NULL,
  completed_at         TIMESTAMP         NULL,
  failed_at            TIMESTAMP         NULL,
  created_at           TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tasks_task_code (task_code),
  KEY idx_tasks_employee_id (employee_id),
  KEY idx_tasks_status (status),
  KEY idx_tasks_priority (priority),
  KEY idx_tasks_due_date (due_date),
  CONSTRAINT fk_tasks_employee
    FOREIGN KEY (employee_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_tasks_assigned_by
    FOREIGN KEY (assigned_by_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Uploaded files (file_path) and external links (file_url) that belong to a task.
CREATE TABLE IF NOT EXISTS task_attachments (
  id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  task_id    INT UNSIGNED  NOT NULL,
  file_name  VARCHAR(255)  NOT NULL,
  file_path  VARCHAR(500)  NULL,
  file_url   VARCHAR(500)  NULL,
  file_type  VARCHAR(50)   NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attachments_task_id (task_id),
  CONSTRAINT fk_attachments_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Messages shown on the employee's dashboard, such as "New task assigned".
CREATE TABLE IF NOT EXISTS task_notifications (
  id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED  NOT NULL,
  task_id    INT UNSIGNED  NOT NULL,
  message    VARCHAR(500)  NOT NULL,
  is_read    TINYINT(1)    NOT NULL DEFAULT 0,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notifications_user_id (user_id),
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notifications_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Service requests sent from the public website. A request is "assigned" while it is linked to an
-- open task; if that task fails or is deleted, the request becomes new again (see requestHelpers.js).
CREATE TABLE IF NOT EXISTS service_requests (
  id             INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  customer_name  VARCHAR(100)  NOT NULL,
  phone_number   VARCHAR(30)   NOT NULL,
  email          VARCHAR(255)  NULL,
  service        VARCHAR(100)  NOT NULL,
  description    TEXT          NOT NULL,
  address        VARCHAR(300)  NOT NULL,
  preferred_date DATE          NULL,
  task_id        INT UNSIGNED  NULL,
  completed_at   TIMESTAMP     NULL DEFAULT NULL,
  rejected_at    TIMESTAMP     NULL DEFAULT NULL,
  reject_reason  VARCHAR(500)  NULL,
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_requests_task_id (task_id),
  CONSTRAINT fk_requests_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;
