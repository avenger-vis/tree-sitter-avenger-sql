FROM t |> SELECT ARRAY_TRANSFORM(a, date->date),
--                                  ^ variable.parameter
--                                      ^ operator
--                                        ^ variable
  ARRAY_FILTER(a, (x, i) -> x > i),
--                 ^ variable.parameter
--                    ^ variable.parameter
--                       ^ operator
--                          ^ variable
--                              ^ variable
  ARRAY_ZIP(a, b, transformation => (x, y) -> x + y)
--                ^ variable.parameter
--                               ^ operator
--                                   ^ variable.parameter
--                                      ^ variable.parameter
--                                         ^ operator
--                                            ^ variable
--                                                ^ variable
