SELECT to_char(2499.00, '$9,999,999.99') AS money_usd,
       to_char(2499.00, 'FML999G999D99') AS fm_l,
       to_char(149.00, '$99.99') AS small,
       to_char(10939.50, '$99,999.99') AS account_balance,
       to_char(0.50, '$0.99') AS coins;
