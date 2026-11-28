
-- 1. USERS: Stores account details and login information
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(150),
    email VARCHAR(255),
    password_hash TEXT,
    role VARCHAR(30)
);

-- Add missing user columns if the table already exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(150);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(30);

-- Prevent duplicate email addresses
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
ON users(email) WHERE email IS NOT NULL;


-- 2. WEDDING: Stores wedding details for each couple
CREATE TABLE IF NOT EXISTS wedding (
    wedding_id SERIAL PRIMARY KEY,
    owner_id INTEGER NOT NULL REFERENCES users(user_id),
    wedding_name VARCHAR(150) NOT NULL,
    wedding_date DATE,
    venue_capacity INTEGER,
    rsvp_deadline DATE
);

-- Add missing wedding columns if needed
ALTER TABLE wedding ADD COLUMN IF NOT EXISTS venue_capacity INTEGER;
ALTER TABLE wedding ADD COLUMN IF NOT EXISTS rsvp_deadline DATE;


-- 3. BUDGET: Stores the total budget for each wedding
CREATE TABLE IF NOT EXISTS budget (
    budget_id SERIAL PRIMARY KEY,
    wedding_id INTEGER NOT NULL UNIQUE REFERENCES wedding(wedding_id),
    total_amount DECIMAL(12, 2) NOT NULL
        CHECK (total_amount > 0)
);


-- 4. VENDOR: Stores vendors and their contract information
CREATE TABLE IF NOT EXISTS vendor (
    vendor_id SERIAL PRIMARY KEY,
    wedding_id INTEGER NOT NULL REFERENCES wedding(wedding_id),
    linked_user_id INTEGER REFERENCES users(user_id),
    vendor_name VARCHAR(150) NOT NULL,
    service_type VARCHAR(100),
    vendor_phone_number VARCHAR(20),
    vendor_email VARCHAR(255),
    contract_total DECIMAL(12, 2)
);

-- Add missing vendor columns if needed
ALTER TABLE vendor ADD COLUMN IF NOT EXISTS linked_user_id INTEGER REFERENCES users(user_id);
ALTER TABLE vendor ADD COLUMN IF NOT EXISTS contract_total DECIMAL(12, 2);


-- 5. PAYMENT: Tracks vendor payments and their status
CREATE TABLE IF NOT EXISTS payment (
    payment_id SERIAL PRIMARY KEY,
    vendor_id INTEGER NOT NULL REFERENCES vendor(vendor_id),
    payment_amount DECIMAL(12, 2) NOT NULL
        CHECK (payment_amount > 0),
    payment_due_date DATE,
    payment_status VARCHAR(20) DEFAULT 'Pending'
        CHECK (
            payment_status IN (
                'Paid',
                'Pending',
                'Overdue',
                'Confirmed'
            )
        ),
    confirmed_by_vendor BOOLEAN DEFAULT FALSE
);

-- Add the vendor confirmation column if needed
ALTER TABLE payment ADD COLUMN IF NOT EXISTS confirmed_by_vendor BOOLEAN DEFAULT FALSE;


-- 6. GUEST: Stores guest contact details and RSVP responses
CREATE TABLE IF NOT EXISTS guest (
    guest_id SERIAL PRIMARY KEY,
    wedding_id INTEGER NOT NULL REFERENCES wedding(wedding_id),
    guest_full_name VARCHAR(150) NOT NULL,
    guest_email VARCHAR(255),
    guest_phone_number VARCHAR(20),
    rsvp_status VARCHAR(20)
        CHECK (rsvp_status IN ('Confirmed', 'Declined', 'Pending')),
    plus_ones INTEGER DEFAULT 0,
    meal VARCHAR(100)
);

-- Add missing guest columns if needed
ALTER TABLE guest ADD COLUMN IF NOT EXISTS plus_ones INTEGER DEFAULT 0;
ALTER TABLE guest ADD COLUMN IF NOT EXISTS meal VARCHAR(100);


-- 7. RSVP TOKEN: Allows guests to respond through secure links
CREATE TABLE IF NOT EXISTS rsvp_token (
    token TEXT PRIMARY KEY,
    guest_id INTEGER NOT NULL REFERENCES guest(guest_id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ
);


-- 8. TASK: Stores wedding tasks, deadlines and progress
CREATE TABLE IF NOT EXISTS task (
    task_id SERIAL PRIMARY KEY,
    wedding_id INTEGER NOT NULL REFERENCES wedding(wedding_id),
    task_title VARCHAR(150) NOT NULL,
    task_description TEXT,
    task_category VARCHAR(100),
    task_priority VARCHAR(50),
    task_due_date DATE,
    task_status VARCHAR(50) DEFAULT 'not started' NOT NULL,
    task_assigned_to INTEGER REFERENCES users(user_id),
    source VARCHAR(100),
    CONSTRAINT task_status_check
        CHECK (task_status IN ('not started', 'in progress', 'completed'))
);

-- Add the source column if the task table already exists
ALTER TABLE task ADD COLUMN IF NOT EXISTS source VARCHAR(100);

-- Give existing tasks a valid default status
UPDATE task
SET task_status = 'not started'
WHERE task_status IS NULL;

-- Ensure every task has a valid status
ALTER TABLE task ALTER COLUMN task_status SET DEFAULT 'not started';
ALTER TABLE task ALTER COLUMN task_status SET NOT NULL;


-- 9. NOTIFICATION LOG: Records sent notifications and their results
CREATE TABLE IF NOT EXISTS notification_log (
    id BIGSERIAL PRIMARY KEY,
    type VARCHAR(100) NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    ref_id VARCHAR(100),
    sent_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    result TEXT
);


-- 10. BUDGET REMAINING VIEW: Calculates budget usage and remaining money
CREATE OR REPLACE VIEW budget_remaining AS
WITH vendor_totals AS (
    -- Calculate the total contract amount for each wedding
    SELECT
        wedding_id,
        SUM(contract_total) AS committed_amount
    FROM vendor
    GROUP BY wedding_id
),
payment_totals AS (
    -- Calculate payments already marked as paid or confirmed
    SELECT
        v.wedding_id,
        SUM(p.payment_amount) FILTER (
            WHERE p.payment_status IN ('Paid', 'Confirmed')
        ) AS paid_amount
    FROM vendor v
    JOIN payment p ON v.vendor_id = p.vendor_id
    GROUP BY v.wedding_id
)
-- Combine budget, vendor and payment information
SELECT
    b.wedding_id,
    b.total_amount,
    b.total_amount - COALESCE(vt.committed_amount, 0)
        AS remaining_amount,
    COALESCE(vt.committed_amount, 0) AS committed_amount,
    COALESCE(pt.paid_amount, 0) AS paid_amount,
    ROUND(
        COALESCE(vt.committed_amount, 0)
        / NULLIF(b.total_amount, 0) * 100,
        2
    ) AS usage_percentage,
    (
        COALESCE(vt.committed_amount, 0)
        >= b.total_amount * 0.80
    ) AS budget_warning
FROM budget b
LEFT JOIN vendor_totals vt
    ON b.wedding_id = vt.wedding_id
LEFT JOIN payment_totals pt
    ON b.wedding_id = pt.wedding_id;


-- 11. INDEXES: Improve searches and queries across the services

-- Find tasks belonging to a specific wedding
CREATE INDEX IF NOT EXISTS idx_task_wedding
ON task(wedding_id);

-- Find tasks by their due dates
CREATE INDEX IF NOT EXISTS idx_task_due_date
ON task(task_due_date);

-- Find vendors belonging to a specific wedding
CREATE INDEX IF NOT EXISTS idx_vendor_wedding
ON vendor(wedding_id);

-- Search vendors by their service type
CREATE INDEX IF NOT EXISTS idx_vendor_service_type
ON vendor(service_type);

-- Find guests belonging to a specific wedding
CREATE INDEX IF NOT EXISTS idx_guest_wedding
ON guest(wedding_id);

-- Find payments belonging to a specific vendor
CREATE INDEX IF NOT EXISTS idx_payment_vendor
ON payment(vendor_id);

-- Find payments by status and due date
CREATE INDEX IF NOT EXISTS idx_payment_status_due_date
ON payment(payment_status, payment_due_date);
