MODULE charts.common;
-- <- keyword
--     ^ namespace
--            ^ namespace
IMPORT MODULE charts.helpers AS h;
--            ^ namespace
--                   ^ namespace
--                              ^ variable
DECLARE threshold, limit_ INT64 DEFAULT 10;
--      ^ variable
--                 ^ variable
--                        ^ type.builtin
SET threshold = 20;
--  ^ variable
SET (a, b) = (1, 2);
--   ^ variable
--      ^ variable
SET threshold = threshold + 1 OPTIONS (every = 1000, enabled = NOT paused);
--  ^ variable
--                            ^ keyword
--                                     ^ property
--                                                   ^ property
CREATE PUBLIC CONSTANT pi = 3.14;
--                     ^ variable
CREATE SCHEMA analytics;
--            ^ namespace
CREATE FUNCTION charts.scale(x FLOAT64, t ANY TYPE) RETURNS FLOAT64 AS (x * 2);
--              ^ function
--                     ^ function
--                           ^ variable.parameter
--                             ^ type.builtin
--                                      ^ variable.parameter
CREATE FUNCTION change(v FLOAT64) OVER w AS (v - LAG(v) OVER w);
--              ^ function
--                     ^ variable.parameter
--                                ^ keyword
--                                     ^ label
--                                                           ^ label
CREATE TABLE FUNCTION recent(n INT64) AS FROM t |> LIMIT n;
--                    ^ function
--                           ^ variable.parameter
CREATE TABLE my-project.sales.daily (day DATE NOT NULL, total NUMERIC(10, 2)) AS FROM t;
--           ^ type
--                      ^ type
--                            ^ type
--                                   ^ variable
--                                       ^ type.builtin
--                                                      ^ variable
--                                                            ^ type.builtin
ALTER TABLE my-project.sales.daily ALTER COLUMN day SET OPTIONS (description = 'The day');
--                                 ^ keyword
--          ^ type
--                           ^ type
--                                       ^ keyword
--                                              ^ variable
--                                                               ^ property
ALTER VIEW sales.daily ALTER COLUMN month SET OPTIONS (title = 'Month');
--         ^ type
--               ^ type
--                                  ^ variable
CREATE VIEW recent_sales AS FROM sales;
--          ^ type
--                               ^ type
FROM `my-project`.sales.orders AS o JOIN customers c USING (customer_id)
--   ^ type
--                      ^ type
--                                ^ variable
--                                       ^ type
--                                                 ^ variable
--                                                          ^ variable
|> WHERE o.total > 10 AND EXTRACT(MONTH FROM o.day) = 1
--       ^ variable
--         ^ property
--                                ^ constant
--                                           ^ variable
--                                             ^ property
|> EXTEND DATE_DIFF(o.day, CURRENT_DATE, DAY) AS age, f(x).y AS z, INTERVAL 3 DAY AS gap
--        ^ function
--                         ^ function
--                                       ^ variable
--                                               ^ variable
--                                                    ^ function
--                                                         ^ property
--                                                                            ^ constant
|> EXTEND IF(a, 1, 2) AS i, SUM(x) OVER w AS s, RANK() OVER (base ORDER BY x) AS r
--        ^ function
--                          ^ function
--                                      ^ label
--                                              ^ function
--                                                           ^ label
|> AGGREGATE COUNT(*) AS n, mark_bar(x => species, range => [0, 1]) GROUP BY island AS isle
--           ^ function
--                          ^ function
--                                   ^ variable.parameter
--                                        ^ variable
--                                                 ^ variable.parameter
--                                                                           ^ variable
--                                                                                     ^ variable
|> SELECT * EXCEPT (n) REPLACE (x + 1 AS x), o.*, STRUCT<a INT64>(1 AS b) AS st
--                  ^ variable
--                              ^ variable
--                                    ^ keyword
--                                           ^ type
--                                                       ^ property
--                                                                     ^ variable
--                                                                           ^ variable
|> SET total = total * 2 |> DROP note |> RENAME old AS new_ |> AS sales_alias
--     ^ variable
--                               ^ variable
--                                              ^ variable
--                                                     ^ variable
--                                                                ^ variable
|> SELECT SUM(x) OVER v AS s WINDOW w AS (PARTITION BY region ORDER BY day), v AS w
--                    ^ label
--                                  ^ label
--                                                     ^ variable
--                                                                           ^ label
--                                                                                ^ label
|> CALL charts.top(TABLE sales, n => 3, other => TABLE extra) AS top_
--      ^ function
--             ^ function
--                       ^ type
--                              ^ variable.parameter
--                                      ^ variable.parameter
--                                                     ^ type
--                                                               ^ variable
|> WITH totals AS (FROM t) |> JOIN totals USING (k)
--      ^ type
--                                 ^ type
|> JOIN UNNEST(tags) AS tag WITH OFFSET AS pos
--             ^ variable
--             ^ variable
--                                         ^ variable
|> JOIN charts.series(start => 1) AS s
--      ^ function
--             ^ function
--                    ^ variable.parameter
|> UNPIVOT (amount FOR quarter IN (q1 AS 'Q1', (q2, q3) AS 'Q23'))
--          ^ variable
--                     ^ variable
--                                 ^ variable
--                                              ^ variable
--                                                  ^ variable
|> PIVOT (SUM(amount) AS total FOR quarter IN ('Q1' AS q1))
--        ^ function
--                       ^ variable
--                                 ^ variable
--                                                     ^ variable
|> TABLESAMPLE SYSTEM (10 PERCENT)
-- ^ keyword
--                        ^ keyword
|> EXTEND CAST(x AS ARRAY<STRUCT<k STRING>>) AS arr, t.select AS sel, t.2023 AS yr;
--                  ^ keyword
--                        ^ keyword
--                               ^ property
--                                 ^ type.builtin
--                                                     ^ property
--                                                                      ^ property
CREATE TABLE FUNCTION f(t TABLE<id INT64>) AS FROM t;
--                      ^ variable.parameter
--                              ^ variable
--                                 ^ type.builtin

-- A component, the modes of its parameters, and its words as names
CREATE COMPONENT component(OUT out INT64, INOUT inout BOOL, IN begin INT64)
BEGIN
  FROM one_row |> SELECT out, inout, begin;
END;

CREATE PUBLIC SCHEMA sales;
--     ^ keyword
--                   ^ namespace
CREATE PRIVATE TABLE raw AS FROM one_row;
--     ^ keyword
--                   ^ type
CREATE PUBLIC VIEW sales.orders AS FROM raw;
--                 ^ type
--                       ^ type
CREATE TOOL inspect(INOUT n INT64) BEGIN FROM one_row; END;
--     ^ keyword
--          ^ function

CREATE TOOL brush(INOUT sel SELECTION, v FLOAT64 COLUMN)
--     ^ keyword
--                                               ^ keyword
BEGIN
  SET sel = v > 0;
  FROM GROUP ROWS |> SELECT v;
END;
