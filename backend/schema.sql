-- =====================================================
-- Hospital Data Breach Management System
-- MySQL Schema (based on ER Diagram)
-- =====================================================

DROP DATABASE IF EXISTS hospital_breach_system;
CREATE DATABASE IF NOT EXISTS hospital_breach_system;
USE hospital_breach_system;

-- =====================================================
-- DEPARTMENT (Generalization: Admin Dept, IT Dept)
-- =====================================================
CREATE TABLE IF NOT EXISTS Department (
  dept_id INT AUTO_INCREMENT PRIMARY KEY,
  dept_name VARCHAR(100) NOT NULL,
  head_person_id INT,
  budget DECIMAL(15,2),
  dept_type ENUM('Admin','IT','General') DEFAULT 'General'
);

-- =====================================================
-- SECURITY PERSONNEL (ISA: Analyst, Manager, Auditor)
-- =====================================================
CREATE TABLE IF NOT EXISTS Security_Personnel (
  person_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20),
  role ENUM('Analyst','Manager','Auditor','Admin') NOT NULL,
  hospital_id INT,
  department_id INT
);

-- =====================================================
-- DATA OWNER
-- =====================================================
CREATE TABLE IF NOT EXISTS Data_Owner (
  owner_id INT AUTO_INCREMENT PRIMARY KEY,
  owner_type VARCHAR(50) NOT NULL
);

-- =====================================================
-- HOSPITAL
-- =====================================================
CREATE TABLE IF NOT EXISTS Hospital (
  hospital_id INT AUTO_INCREMENT PRIMARY KEY,
  address VARCHAR(255) NOT NULL,
  contact_email VARCHAR(150),
  phone VARCHAR(20),
  zip_code VARCHAR(10),
  type VARCHAR(50)
);

-- =====================================================
-- PATIENT
-- =====================================================
CREATE TABLE IF NOT EXISTS Patient (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  dob DATE,
  contact_info VARCHAR(200),
  health_record_no VARCHAR(50) UNIQUE,
  insurance_id VARCHAR(50),
  hospital_id INT,
  FOREIGN KEY (hospital_id) REFERENCES Hospital(hospital_id)
);

-- =====================================================
-- BREACH TYPE (ISA: Cyber Breach, Physical Breach)
-- =====================================================
CREATE TABLE IF NOT EXISTS Breach_Type (
  breach_type_id INT AUTO_INCREMENT PRIMARY KEY,
  type_name VARCHAR(100) NOT NULL,
  category ENUM('Cyber','Physical') NOT NULL,
  description TEXT,
  attack_vector VARCHAR(100),
  method VARCHAR(100)
);

-- =====================================================
-- BREACH INCIDENT (Central Entity)
-- =====================================================
CREATE TABLE IF NOT EXISTS Breach_Incident (
  breach_id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL,
  breach_type_id INT NOT NULL,
  location_of_breach VARCHAR(200),
  occurrence_date DATE NOT NULL,
  individuals_affected INT DEFAULT 0,
  status ENUM('Open','Investigating','Closed') DEFAULT 'Open',
  FOREIGN KEY (hospital_id) REFERENCES Hospital(hospital_id),
  FOREIGN KEY (breach_type_id) REFERENCES Breach_Type(breach_type_id)
);

-- =====================================================
-- INVESTIGATION
-- =====================================================
CREATE TABLE IF NOT EXISTS Investigation (
  investigation_id INT AUTO_INCREMENT PRIMARY KEY,
  breach_id INT NOT NULL,
  responsible_person_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  findings TEXT,
  description TEXT,
  FOREIGN KEY (breach_id) REFERENCES Breach_Incident(breach_id),
  FOREIGN KEY (responsible_person_id) REFERENCES Security_Personnel(person_id)
);

-- =====================================================
-- REMEDIATION ACTION
-- =====================================================
CREATE TABLE IF NOT EXISTS Remediation_Action (
  action_id INT AUTO_INCREMENT PRIMARY KEY,
  breach_id INT NOT NULL,
  responsible_person_id INT NOT NULL,
  action_taken TEXT,
  status ENUM('Pending','In Progress','Completed') DEFAULT 'Pending',
  FOREIGN KEY (breach_id) REFERENCES Breach_Incident(breach_id),
  FOREIGN KEY (responsible_person_id) REFERENCES Security_Personnel(person_id)
);

-- =====================================================
-- NOTIFICATION (ISA: Email Notification, SMS Notification)
-- =====================================================
CREATE TABLE IF NOT EXISTS Notification (
  notif_id INT AUTO_INCREMENT PRIMARY KEY,
  breach_id INT NOT NULL,
  channel ENUM('Email','SMS') NOT NULL,
  recipient VARCHAR(200) NOT NULL,
  sent_datetime DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('Sent','Failed','Pending') DEFAULT 'Pending',
  FOREIGN KEY (breach_id) REFERENCES Breach_Incident(breach_id)
);

-- =====================================================
-- COMPLIANCE REPORT
-- =====================================================
CREATE TABLE IF NOT EXISTS Compliance_Report (
  report_id INT AUTO_INCREMENT PRIMARY KEY,
  breach_id INT NOT NULL,
  report_status ENUM('Draft','Submitted','Approved','Rejected') DEFAULT 'Draft',
  date_filed DATE,
  regulatory_body VARCHAR(100),
  submitted_by INT,
  FOREIGN KEY (breach_id) REFERENCES Breach_Incident(breach_id),
  FOREIGN KEY (submitted_by) REFERENCES Security_Personnel(person_id)
);

-- =====================================================
-- AUDIT LOG
-- =====================================================
CREATE TABLE IF NOT EXISTS Audit_Log (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action_type VARCHAR(50) NOT NULL,
  ip_address VARCHAR(45),
  details JSON,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- USERS (for Authentication)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Admin','Manager','Analyst','Auditor') NOT NULL,
  person_id INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (person_id) REFERENCES Security_Personnel(person_id)
);

-- =====================================================
-- ADD FOREIGN KEYS TO DEPARTMENT
-- =====================================================
ALTER TABLE Department ADD FOREIGN KEY (head_person_id) REFERENCES Security_Personnel(person_id);
ALTER TABLE Security_Personnel ADD FOREIGN KEY (department_id) REFERENCES Department(dept_id);
ALTER TABLE Security_Personnel ADD FOREIGN KEY (hospital_id) REFERENCES Hospital(hospital_id);

-- =====================================================
-- SAMPLE SEED DATA
-- =====================================================

-- Hospitals
INSERT INTO Hospital (address, contact_email, phone, zip_code, type) VALUES
('Apollo Hospital, Mumbai', 'admin@apollo.com', '022-12345678', '400001', 'Multi-Specialty'),
('AIIMS, New Delhi', 'admin@aiims.in', '011-98765432', '110029', 'Government'),
('Fortis Hospital, Bangalore', 'admin@fortis.com', '080-55667788', '560001', 'Private'),
('Max Hospital, Gurugram', 'admin@max.com', '0124-4455667', '122001', 'Private'),
('Medanta, Lucknow', 'admin@medanta.com', '0522-1234567', '226001', 'Multi-Specialty');

-- Departments
INSERT INTO Department (dept_name, dept_type) VALUES
('IT Security', 'IT'),
('Administration', 'Admin'),
('Compliance & Risk', 'General');

-- Security Personnel
INSERT INTO Security_Personnel (name, email, phone, role, hospital_id, department_id) VALUES
('Rajesh Kumar', 'rajesh@apollo.com', '9876543210', 'Admin', 1, 1),
('Priya Singh', 'priya@aiims.in', '9876543211', 'Analyst', 2, 1),
('Amit Sharma', 'amit@fortis.com', '9876543212', 'Manager', 3, 2),
('Sneha Patel', 'sneha@max.com', '9876543213', 'Auditor', 4, 3),
('Vikram Rao', 'vikram@medanta.com', '9876543214', 'Analyst', 5, 1);

-- Breach Types
INSERT INTO Breach_Type (type_name, category, description, attack_vector, method) VALUES
('Ransomware Attack', 'Cyber', 'Encryption of hospital data with ransom demand', 'Phishing Email', NULL),
('SQL Injection', 'Cyber', 'Database exploitation through unvalidated inputs', 'Web Application', NULL),
('Unauthorized Physical Access', 'Physical', 'Unauthorized entry to server room or file storage', NULL, 'Forced Entry'),
('Lost/Stolen Device', 'Physical', 'Laptop or USB drive containing patient data lost or stolen', NULL, 'Theft'),
('Insider Threat', 'Cyber', 'Data exfiltration by an authorized employee', 'Internal Network', NULL),
('Man-in-the-Middle', 'Cyber', 'Interception of data in transit between systems', 'Network Sniffing', NULL);

-- Patients
INSERT INTO Patient (name, dob, contact_info, health_record_no, insurance_id, hospital_id) VALUES
('Anita Desai', '1985-03-15', 'anita@email.com', 'HR-001', 'INS-A001', 1),
('Mohit Verma', '1990-07-22', 'mohit@email.com', 'HR-002', 'INS-A002', 1),
('Kavita Joshi', '1978-11-30', 'kavita@email.com', 'HR-003', 'INS-B001', 2),
('Suresh Nair', '1995-01-10', 'suresh@email.com', 'HR-004', 'INS-C001', 3),
('Deepa Menon', '1982-06-18', 'deepa@email.com', 'HR-005', 'INS-D001', 4),
('Rahul Gupta', '1988-09-25', 'rahul@email.com', 'HR-006', 'INS-E001', 5),
('Meena Kumari', '1975-12-05', 'meena@email.com', 'HR-007', 'INS-A003', 1),
('Arun Tiwari', '1992-04-14', 'arun@email.com', 'HR-008', 'INS-B002', 2);

-- Breach Incidents
INSERT INTO Breach_Incident (hospital_id, breach_type_id, location_of_breach, occurrence_date, individuals_affected, status) VALUES
(1, 1, 'IT Server Room - Wing A', '2025-01-15', 1500, 'Closed'),
(2, 2, 'Patient Portal', '2025-02-20', 3200, 'Closed'),
(3, 3, 'Records Storage Room', '2025-03-10', 450, 'Investigating'),
(1, 5, 'HR Department', '2025-04-05', 800, 'Open'),
(4, 4, 'Radiology Lab', '2025-05-18', 200, 'Investigating'),
(5, 1, 'Main Data Center', '2025-06-22', 5000, 'Open'),
(2, 6, 'Pharmacy Network', '2025-07-30', 1200, 'Investigating'),
(3, 2, 'Billing System', '2025-08-12', 900, 'Open');

-- Investigations
INSERT INTO Investigation (breach_id, responsible_person_id, start_date, end_date, findings, description) VALUES
(1, 1, '2025-01-16', '2025-02-15', 'Ransomware entered via phishing email. All data recovered from backup.', 'Full forensic investigation of ransomware attack'),
(2, 2, '2025-02-21', '2025-03-20', 'SQL injection via patient portal login form. Patched and secured.', 'Investigation of SQL injection breach'),
(3, 3, '2025-03-11', NULL, NULL, 'Ongoing investigation of unauthorized physical access'),
(5, 5, '2025-05-19', NULL, NULL, 'Investigation of stolen laptop from radiology');

-- Remediation Actions
INSERT INTO Remediation_Action (breach_id, responsible_person_id, action_taken, status) VALUES
(1, 1, 'Deployed advanced email filtering, conducted phishing awareness training', 'Completed'),
(2, 2, 'Implemented parameterized queries, deployed WAF', 'Completed'),
(3, 3, 'Installing biometric access controls', 'In Progress'),
(4, 1, 'Reviewing employee access logs', 'Pending'),
(5, 5, 'Encrypting all portable devices', 'In Progress');

-- Notifications
INSERT INTO Notification (breach_id, channel, recipient, sent_datetime, status) VALUES
(1, 'Email', 'admin@apollo.com', '2025-01-16 10:00:00', 'Sent'),
(1, 'SMS', '9876543210', '2025-01-16 10:05:00', 'Sent'),
(2, 'Email', 'admin@aiims.in', '2025-02-21 09:00:00', 'Sent'),
(6, 'Email', 'admin@medanta.com', '2025-06-23 08:00:00', 'Sent'),
(6, 'SMS', '9876543214', '2025-06-23 08:05:00', 'Failed');

-- Compliance Reports
INSERT INTO Compliance_Report (breach_id, report_status, date_filed, regulatory_body, submitted_by) VALUES
(1, 'Approved', '2025-02-20', 'HIPAA', 4),
(2, 'Submitted', '2025-03-25', 'HIPAA', 4),
(3, 'Draft', '2025-04-01', 'CERT-In', 4);

-- Users (password: admin123 for all — bcrypt hash)
INSERT INTO users (email, password_hash, role, person_id) VALUES
('rajesh@apollo.com', '$2a$10$xVqYLGEMzJ9zQhMhgq0pbuUlN7KKHzivLYMZS7.JNMdP0xr/m0G3e', 'Admin', 1),
('priya@aiims.in', '$2a$10$xVqYLGEMzJ9zQhMhgq0pbuUlN7KKHzivLYMZS7.JNMdP0xr/m0G3e', 'Analyst', 2),
('amit@fortis.com', '$2a$10$xVqYLGEMzJ9zQhMhgq0pbuUlN7KKHzivLYMZS7.JNMdP0xr/m0G3e', 'Manager', 3),
('sneha@max.com', '$2a$10$xVqYLGEMzJ9zQhMhgq0pbuUlN7KKHzivLYMZS7.JNMdP0xr/m0G3e', 'Auditor', 4);

-- Audit Logs
INSERT INTO Audit_Log (user_id, action_type, ip_address, details) VALUES
(1, 'LOGIN', '192.168.1.100', '{"email":"rajesh@apollo.com"}'),
(1, 'CREATE_BREACH', '192.168.1.100', '{"breach_id":1}'),
(2, 'LOGIN', '192.168.1.101', '{"email":"priya@aiims.in"}');
