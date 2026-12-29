-- Closed union types, singleton literal types, struct field defaults/options, TOOLS, and MATCH.

DECLARE fallback INT64 DEFAULT 1;

CREATE TYPE Align AS 'left' | 'center' | 'right';
CREATE TYPE Idle AS STRUCT<kind 'idle'>;
CREATE TYPE Click AS STRUCT<
  kind 'click',
  x INT64 DEFAULT fallback OPTIONS (description = 'X coordinate.'),
  delta INT64 DEFAULT -1
>;
CREATE TYPE Event AS Idle | Click;

CREATE COMPONENT widget(tools TOOLS DEFAULT []) BEGIN
  FROM t
  |> MATCH ev
    WHEN Click { x, ... } WHERE x > 0 THEN (|> SELECT x)
    WHEN _ THEN (|> SELECT 0)
    ELSE (|> SELECT -1)
  END
END;

FROM t |> SELECT
  CAST(a AS 'left' | 'right'),
  ev IS 'left' | 'center',
  MATCH ev
    WHEN Idle {} | Click { kind: 'click', x AS n, foo: Idle, ... } AS hit WHERE n > 0 THEN n
    WHEN -1 THEN 0
    WHEN INT64 THEN 1
    WHEN STRING AS s THEN 4
    WHEN _ AS other THEN 2
    ELSE 3
  END,
  match m;
