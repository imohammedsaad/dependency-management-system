-- ============================================================
-- Secure Dependency Management System - Database Schema
-- PostgreSQL | Normalized to 3NF
-- ============================================================

-- Drop tables if they exist (for re-runs)
DROP TABLE IF EXISTS project_packages CASCADE;
DROP TABLE IF EXISTS vulnerabilities CASCADE;
DROP TABLE IF EXISTS packages CASCADE;
DROP TABLE IF EXISTS projects CASCADE;

-- ============================================================
-- PROJECTS TABLE
-- ============================================================
CREATE TABLE projects (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PACKAGES TABLE
-- Stores unique package metadata (name + version)
-- ============================================================
CREATE TABLE packages (
    id        SERIAL PRIMARY KEY,
    name      VARCHAR(255) NOT NULL,
    version   VARCHAR(50)  NOT NULL,
    license   VARCHAR(100),
    ecosystem VARCHAR(50)  DEFAULT 'maven',   -- maven, npm, pypi, etc.
    created_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (name, version)
);

-- ============================================================
-- VULNERABILITIES TABLE
-- Mock CVE data linked to packages
-- ============================================================
CREATE TABLE vulnerabilities (
    id           SERIAL PRIMARY KEY,
    package_id   INT REFERENCES packages(id) ON DELETE CASCADE,
    cve_id       VARCHAR(30)  NOT NULL,          -- e.g. CVE-2021-44228
    severity     VARCHAR(20)  NOT NULL,          -- CRITICAL / HIGH / MEDIUM / LOW
    cvss_score   DECIMAL(3,1) CHECK (cvss_score >= 0 AND cvss_score <= 10),
    description  TEXT,
    fix_version  VARCHAR(50),                    -- NULL means no fix yet
    published_at DATE
);

-- ============================================================
-- PROJECT_PACKAGES (Many-to-Many join table)
-- A project can use many packages; a package can be in many projects
-- ============================================================
CREATE TABLE project_packages (
    project_id INT REFERENCES projects(id) ON DELETE CASCADE,
    package_id INT REFERENCES packages(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, package_id)
);

-- ============================================================
-- INDEXES for common query patterns
-- ============================================================
CREATE INDEX idx_vulnerabilities_package_id ON vulnerabilities(package_id);
CREATE INDEX idx_project_packages_project_id ON project_packages(project_id);
CREATE INDEX idx_project_packages_package_id ON project_packages(package_id);

-- ============================================================
-- SEED DATA — Mock Security Dataset
-- ============================================================

-- Projects
INSERT INTO projects (name) VALUES
    ('PaymentService'),
    ('InventoryAPI'),
    ('AuthModule');

-- Packages
INSERT INTO packages (name, version, license, ecosystem) VALUES
    ('log4j-core',          '2.14.1',  'Apache-2.0', 'maven'),
    ('spring-core',         '5.3.9',   'Apache-2.0', 'maven'),
    ('jackson-databind',    '2.12.3',  'Apache-2.0', 'maven'),
    ('commons-text',        '1.9',     'Apache-2.0', 'maven'),
    ('netty-handler',       '4.1.68',  'Apache-2.0', 'maven'),
    ('hibernate-core',      '5.4.32',  'LGPL-2.1',   'maven'),
    ('bcprov-jdk15on',      '1.68',    'MIT',        'maven'),
    ('snakeyaml',           '1.29',    'Apache-2.0', 'maven');

-- Vulnerabilities (mock CVE data)
INSERT INTO vulnerabilities (package_id, cve_id, severity, cvss_score, description, fix_version, published_at) VALUES
    (1, 'CVE-2021-44228', 'CRITICAL', 10.0, 'Log4Shell - Remote code execution via JNDI lookup in log messages', '2.15.0', '2021-12-10'),
    (1, 'CVE-2021-45046', 'CRITICAL',  9.0, 'Log4j2 thread context lookup pattern - incomplete fix for CVE-2021-44228', '2.16.0', '2021-12-14'),
    (3, 'CVE-2021-20190', 'HIGH',      8.8, 'Jackson Databind unsafe deserialization via FasterXML', '2.12.6', '2021-01-19'),
    (4, 'CVE-2022-33980', 'CRITICAL',  9.8, 'Apache Commons Text StringSubstitutor RCE via script/dns/url lookups', '1.10.0', '2022-10-13'),
    (2, 'CVE-2022-22965', 'CRITICAL',  9.8, 'Spring4Shell - RCE in Spring MVC via data binding', '5.3.18', '2022-03-31'),
    (5, 'CVE-2021-43797', 'MEDIUM',    6.5, 'Netty HTTP request smuggling via transfer-encoding whitespace', '4.1.71', '2021-12-09'),
    (8, 'CVE-2022-1471',  'CRITICAL',  9.8, 'SnakeYAML Constructor deserialization RCE', '2.0',    '2022-10-13');

-- Project → Package mappings
INSERT INTO project_packages (project_id, package_id) VALUES
    (1, 1), (1, 2), (1, 3), (1, 6),   -- PaymentService uses log4j, spring, jackson, hibernate
    (2, 3), (2, 4), (2, 5), (2, 7),   -- InventoryAPI uses jackson, commons-text, netty, bcprov
    (3, 1), (3, 2), (3, 8);           -- AuthModule uses log4j, spring, snakeyaml
