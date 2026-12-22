CREATE TABLE FUNCTION label(src ANY TABLE, key COLUMN<INT64> OF src, keys COLUMNS OF src, flag COLUMN NAME DEFAULT NULL)
RETURNS TABLE<src.* EXCEPT (key), COLUMN(flag) BOOL> AS (
    FROM src
    |> SET COLUMN(key) = key + 1, pos.x = pos.x + 1, COLUMN(key).x = key.x + 1
    |> DROP COLUMN(key), COLUMNS(keys)
    |> RENAME COLUMN(key) AS total, COLUMN(key) AS COLUMN(flag)
    |> SELECT * EXCEPT (COLUMN(key), COLUMNS(keys)) REPLACE (key + 1 AS COLUMN(key)), TRUE AS COLUMN(flag)
    |> UNPIVOT (amount FOR measure IN (COLUMN(key), COLUMNS(keys)))
);
CREATE TABLE FUNCTION series(n INT64) RETURNS TABLE<i INT64>
LANGUAGE js AS 'return {columns:{i:[n]}}';
CREATE TABLE FUNCTION positions(src ANY TABLE, ids COLUMNS<INT64> OF src)
RETURNS TABLE<src.*, x FLOAT64> LANGUAGE wasm AS FILE 'layout.wasm';
FROM series(3) |> CALL positions([i]);
