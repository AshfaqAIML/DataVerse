SELECT first_name || ' ' || last_name AS employee, job_title FROM employees WHERE manager_id IS NULL;
