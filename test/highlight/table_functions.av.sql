CREATE TABLE FUNCTION label(src ANY TABLE, key COLUMN<INT64> OF src, keys COLUMNS OF src, flag COLUMN NAME DEFAULT NULL)
RETURNS TABLE<src.* EXCEPT (key), COLUMN(flag) BOOL> AS (
    FROM src |> SELECT * EXCEPT (COLUMN(key), COLUMNS(keys)), TRUE AS COLUMN(flag)
);
CREATE TABLE FUNCTION series(n INT64) RETURNS TABLE<i INT64>
LANGUAGE js AS 'return {columns:{i:[n]}}';
CREATE TABLE FUNCTION positions(src ANY TABLE, ids COLUMNS<INT64> OF src)
RETURNS TABLE<src.*, x FLOAT64> LANGUAGE wasm AS FILE 'layout.wasm';
FROM series(3) |> CALL positions([i]);
