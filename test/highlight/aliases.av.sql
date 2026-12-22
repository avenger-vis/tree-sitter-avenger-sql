MODULE geometry;
CREATE PUBLIC TYPE Vec2 AS STRUCT<x FLOAT64, y FLOAT64>;
CREATE PUBLIC FUNCTION offset_point(p geometry.Vec2) RETURNS Vec2 AS (
    NEW geometry.Vec2 { x: p.x + 1, y: p.y }
);
CREATE PRIVATE CONSTANT points = ARRAY<Vec2>[{ x: 1, y: 2 }];
CREATE PRIVATE CONSTANT sample = STRUCT { a: 1 };
CREATE PRIVATE CONSTANT typed = STRUCT<a INT64> { a: 1 };
CREATE PUBLIC TYPE Point<Coord = FLOAT64> AS STRUCT<x Coord, y Coord>;
CREATE PRIVATE CONSTANT pixel = NEW geometry.Point<INT64> { x: 1, y: 2 };
CREATE PUBLIC TYPE Point3D AS STRUCT<Vec2.* EXCEPT (y), z FLOAT64>;
CREATE PUBLIC FUNCTION read_x(p STRUCT<Point<FLOAT64>.x, ...>) RETURNS Point<FLOAT64>.x AS (p.x);
