SELECT to_number('1,234.50', '9G999D99') AS parsed_money,
       to_number('$2,499.00', 'L9G999D99') AS parsed_money2,
       to_number('42', '999') AS parsed_int;
