SELECT to_char(10939.50, 'FM$999,990.99') AS v1,
       to_char(10939.50, 'FM$000,000.99') AS v2,
       to_char(10939.50, '$999,990.99') AS v3,
       to_char(385000.00, 'FM$999,999,990.99') AS v4,
       to_char(154.67, 'FM$999,990.99') AS v5,
       to_char(0.42, 'FM$0.99') AS v6;
