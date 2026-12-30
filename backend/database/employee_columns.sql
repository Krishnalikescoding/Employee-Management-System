ALTER TABLE users ADD COLUMN last_name VARCHAR(100) NULL AFTER first_name;
ALTER TABLE users ADD COLUMN phone_number VARCHAR(30) NULL AFTER last_name;
ALTER TABLE users ADD COLUMN designation VARCHAR(100) NULL AFTER phone_number;
ALTER TABLE users ADD COLUMN joining_date DATE NULL AFTER designation;
