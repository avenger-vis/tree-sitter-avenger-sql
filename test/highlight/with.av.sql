FROM t |> SELECT WITH(x AS a, y AS x, y) AS result
--               ^ keyword
--                    ^ variable
--                         ^ variable
--                            ^ variable
--                                 ^ variable
--                                    ^ variable
