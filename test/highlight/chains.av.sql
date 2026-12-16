FROM t |> SELECT
  n.ABS(), (n).ABS(), t.n.(SAFE.SQRT)(), (n).(SAFE.SQRT)(),
  (s).field.ABS(), 'abc'.LEFT(2).RIGHT(1),
  [1,2].ARRAY_FILTER(x -> x > 1).ARRAY_SUM().APPLY(t -> t*t),
  (n).SUM() OVER ().ABS(), (a).b, (a).*,
  (a)[OFFSET(1)].foo(1).bar,
  (TRUE).IF(n,0),
  (n).ABS().SAFE.DIV(2),
  (n).COUNT(DISTINCT), (n).ARRAY_AGG(ORDER BY n);
