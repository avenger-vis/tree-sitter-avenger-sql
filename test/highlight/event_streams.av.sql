CREATE EVENT STREAM drags AS (
--     ^ keyword
--           ^ keyword
--                  ^ type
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
CREATE EVENT STREAM actions AS (FROM MERGE_EVENTS(drags, keys));
--                                   ^ function
SET phases = ARRAY(FROM NEW_EVENTS(actions) |> SELECT phase);
--                      ^ function
FROM event.stream |> SELECT event, stream, per, match, classifier;
--   ^ type
--         ^ type
--                          ^ variable
--                                 ^ variable
--                                         ^ variable
--                                              ^ variable
--                                                     ^ variable
