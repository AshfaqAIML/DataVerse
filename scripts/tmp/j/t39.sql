SELECT jsonb_build_object(
         'customer', first_name || ' ' || last_name,
         'city', city,
         'since', to_char(since, 'YYYY-MM'),
         'risk', risk_rating
       ) AS card
FROM customers
WHERE customer_id <= 3
ORDER BY customer_id;
