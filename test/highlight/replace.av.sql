FROM t |> SELECT REPLACE_FIELDS(s, 1 AS a.b) AS updated
--               ^ function
--                                      ^ property
--                                        ^ property
