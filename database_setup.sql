-- Rising Army Security Database Setup
-- Run this script to create the database and initial admin user

-- Create database (run this if database doesn't exist)
-- CREATE DATABASE rising_army_db;
-- USE rising_army_db;

-- Tables will be created automatically by the application
-- But you can run this manually if needed:

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'viewer') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sites table
CREATE TABLE IF NOT EXISTS sites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    site_name VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    contact VARCHAR(20) NOT NULL,
    site_id INT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE SET NULL
);

-- Create salary table
CREATE TABLE IF NOT EXISTS salary (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT NOT NULL,
    basic_salary DECIMAL(10,2) NOT NULL,
    overtime DECIMAL(10,2) DEFAULT 0,
    deductions DECIMAL(10,2) DEFAULT 0,
    net_salary DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending', 'paid') DEFAULT 'pending',
    month INT NOT NULL,
    year INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Create logs table
CREATE TABLE IF NOT EXISTS logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    action VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

-- Insert default admin user
-- Password: admin123 (hashed with bcrypt)
INSERT IGNORE INTO admins (username, password_hash, role) 
VALUES ('admin', '$2b$12$LQv3c1yqBwlVHpPjrF3MyOAP.k5l.5WhIy/N/HfY8nY5QgZjq0u4m', 'admin');

-- Insert sample sites
INSERT IGNORE INTO sites (id, site_name, location, description) 
VALUES 
    (1, 'Corporate Office Complex', 'Sector 14, Gurgaon', 'Main corporate building with 24/7 security coverage'),
    (2, 'Industrial Park Gate 1', 'Phase 2, Industrial Area', 'Primary entrance security checkpoint'),
    (3, 'Residential Complex', 'DLF City Phase 3', 'Residential area perimeter security');

-- Insert sample employees
INSERT IGNORE INTO employees (id, name, role, contact, site_id, status) 
VALUES 
    (1, 'Rajesh Kumar', 'Security Guard', '+91-9876543210', 1, 'active'),
    (2, 'Amit Singh', 'Senior Security Officer', '+91-9876543211', 1, 'active'),
    (3, 'Suresh Sharma', 'Security Guard', '+91-9876543212', 2, 'active'),
    (4, 'Manoj Verma', 'Supervisor', '+91-9876543213', 3, 'active'),
    (5, 'Vikram Singh', 'Security Guard', '+91-9876543214', 3, 'active');

-- Insert sample salary records for current month
INSERT IGNORE INTO salary (employee_id, basic_salary, overtime, deductions, net_salary, payment_status, month, year) 
VALUES 
    (1, 25000.00, 2000.00, 1000.00, 26000.00, 'paid', MONTH(CURRENT_DATE), YEAR(CURRENT_DATE)),
    (2, 35000.00, 3000.00, 1500.00, 36500.00, 'paid', MONTH(CURRENT_DATE), YEAR(CURRENT_DATE)),
    (3, 25000.00, 1500.00, 800.00, 25700.00, 'pending', MONTH(CURRENT_DATE), YEAR(CURRENT_DATE)),
    (4, 40000.00, 4000.00, 2000.00, 42000.00, 'pending', MONTH(CURRENT_DATE), YEAR(CURRENT_DATE)),
    (5, 25000.00, 1000.00, 500.00, 25500.00, 'pending', MONTH(CURRENT_DATE), YEAR(CURRENT_DATE));

-- Display success message
SELECT 'Database setup completed successfully!' as message;
SELECT 'Default admin login - Username: admin, Password: admin123' as login_info;
