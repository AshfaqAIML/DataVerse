set -e
run() {
  echo "########## $1 [$2]"
  bun scripts/sql-expected.ts "$3" "$2"
  echo
}
run b-b1 ecommerce "INSERT INTO categories (category_id, name, description) VALUES (9, 'Drones', 'Camera drones and spare parts') RETURNING category_id, name;"
run b-b2 hospital "INSERT INTO doctors (doctor_id, first_name, last_name, dept_id, specialization, hire_date, salary) VALUES (13, 'Petra', 'Novak', 3, 'Pediatric cardiology', '2026-09-01', 229000.00) RETURNING doctor_id, last_name, specialization;"
run b-b3 banking "INSERT INTO accounts (account_id, customer_id, branch_id, account_type, balance, opened) VALUES (32, 18, 5, 'savings', 500.00, '2026-11-01') RETURNING account_id, account_type, is_active;"
run b-b4 university "INSERT INTO departments (dept_id, code, name, building, budget) VALUES (7, 'ART', 'Fine Arts', 'Kahlo Hall', 650000.00), (8, 'MUS', 'Music', 'Kahlo Hall', 720000.00) RETURNING dept_id, code, name;"
run b-i1 ecommerce "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (50, 28, 2, 29.00) RETURNING order_id, product_id, quantity, unit_price;"
run b-i2 retail "INSERT INTO stores (store_id, name, city, state, opened, sqft) VALUES (6, 'Harborview', 'Fairview', 'WA', '2026-11-06', 7200) RETURNING store_id, name, city, sqft;"
run b-i3 hr "INSERT INTO employees (employee_id, first_name, last_name, email, dept_id, job_title, manager_id, hire_date, salary, terminated, is_remote) VALUES (31, 'Aiden', 'Cross', 'aiden.cross@heliosworks.example', 8, 'Data Analyst', 28, '2026-11-02', 98000.00, NULL, true) RETURNING employee_id, first_name, job_title, manager_id;"
run b-i4 university "INSERT INTO enrollments (student_id, course_id, term, grade) VALUES (16, 5, '2026F', NULL) RETURNING student_id, course_id, term, grade;"
run b-a1 ecommerce "INSERT INTO products (product_id, category_id, name, brand, price, stock, rating, launched) VALUES (29, 6, 'TabSlate 13 Tablet', 'Vantura', 749.00, 25, NULL, '2026-11-03') RETURNING product_id, name, price, stock, price * stock AS stock_value;"
run b-a2 retail "INSERT INTO inventory (store_id, product_id, on_hand, reorder_level, last_counted) VALUES (3, 12, 6, 4, '2026-11-12'), (3, 14, 5, 3, '2026-11-12') RETURNING store_id, product_id, on_hand, reorder_level;"
run b-a3 banking "INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description) VALUES (101, 31, 'deposit', 255.00, 1000.00, '2026-11-14 09:30', 'mobile', 'Check deposit') RETURNING txn_id, account_id, txn_type, balance_after;"
run b-a4 hospital "INSERT INTO prescriptions (prescription_id, admission_id, medication, dosage, frequency, start_date, end_date, prescribed_by) VALUES (35, 29, 'Azithromycin', '250 mg', 'once daily', '2026-11-08', '2026-11-12', 5) RETURNING prescription_id, admission_id, medication, end_date;"
