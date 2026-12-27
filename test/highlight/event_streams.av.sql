CREATE STREAM drags AS (
--     ^ keyword
--            ^ type
  FROM avenger.events
  |> MATCH_RECOGNIZE (
    MEASURES CLASSIFIER() AS phase
--           ^ function
--                           ^ variable
    ALL ROWS PER MATCH
--  ^ keyword
--      ^ keyword
--           ^ keyword
--               ^ keyword
    PATTERN (press motion*)
    DEFINE press AS type = 'mouse_down', motion AS type = 'cursor_moved'
  )
);
CREATE STREAM actions AS (FROM MERGE_EVENTS(drags, keys));
--                             ^ function
SET phases = ARRAY(FROM NEW_EVENTS(actions) |> SELECT phase);
--                      ^ function
CREATE STREAM clicks (x INT64);
--     ^ keyword
--            ^ type
DECLARE count INT64 DEFAULT 0 WITH STREAM REDUCE (cur, next) -> cur + next;
--                            ^ keyword
--                                 ^ keyword
--                                        ^ keyword
INSERT INTO clicks (x) VALUES (count);
-- <- keyword
--     ^ keyword
--          ^ type
--                     ^ keyword
--                             ^ variable
CREATE COMPONENT c(OUT s STREAM (x INT64)) BEGIN FROM s; END;
--                       ^ keyword
FROM event.stream |> SELECT insert, event, stream, per, match, classifier, reduce, values;
--   ^ type
--         ^ type
--                          ^ variable
--                                  ^ variable
--                                         ^ variable
--                                                 ^ variable
--                                                      ^ variable
--                                                             ^ variable
--                                                                         ^ variable
--                                                                                 ^ variable
