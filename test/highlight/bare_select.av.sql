--| Bare SELECT queries, piping, DDL views, and select() tool call disambiguation.
SELECT slider(&bound, domain => [0, 100], label => '*Limit*') AS s;
-- <- keyword
--     ^ function
--              ^ variable
--                    ^ variable.parameter
--                                                  ^ string
--                                                            ^ keyword

SELECT DISTINCT 1 AS a
-- <- keyword
--     ^ keyword
|> EXTEND a + 1 AS b
-- <- operator
-- ^ keyword
|> WHERE b > 1;
-- <- operator
-- ^ keyword

SELECT AS STRUCT 1 AS a;
-- <- keyword
--     ^ keyword
--        ^ keyword

CREATE VIEW v AS SELECT 1 AS a;
--               ^ keyword

FROM t |> AGGREGATE mark_symbol(x => a, tools => [(select(&brush))]) AS chart;
--                                                 ^ function
