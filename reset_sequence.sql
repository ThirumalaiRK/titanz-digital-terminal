-- Find the correct sequence name first
SELECT c.relname FROM pg_class c WHERE c.relkind = 'S';

-- Once you find it (likely something like 'orders_id_seq' or auto-generated), replace NAME_HERE below:
-- ALTER SEQUENCE "NAME_HERE" RESTART WITH 1;

-- ALTERNATIVE: Reseed via the ID column directly (Works if order_number is an IDENTITY column)
ALTER TABLE orders ALTER COLUMN order_number RESTART WITH 1;
