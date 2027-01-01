--| Inline GROUP BY level-of-detail (LOD) modifiers in aggregate and mark calls.
FROM penguins |> AGGREGATE
  COUNT(* GROUP BY ()) AS total,
  --      ^ keyword
  --            ^ keyword
  AVG(body_mass_g GROUP BY ALL) AS full_avg,
  --              ^ keyword
  --                    ^ keyword
  --                       ^ keyword
  SUM(body_mass_g GROUP BY region, cat) AS sub_sum,
  --                       ^ variable
  --                               ^ variable
  AVG(body_mass_g GROUP BY bin(body_mass_g)) AS bin_avg,
  --                       ^ function
  --                           ^ variable
  SUM(body_mass_g WHERE flag HAVING MAX flipper_length_mm GROUP BY ALL EXCEPT (cat) ORDER BY island LIMIT 5) AS combo,
  --                                                      ^ keyword
  --                                                               ^ keyword
  --                                                                   ^ keyword
  --                                                                           ^ variable
  AGG(m WHERE flag GROUP BY ()) AS ratio,
  --  ^ variable
  --               ^ keyword
  f(group => col GROUP BY ()) AS named_group,
  --^ variable.parameter
  --         ^ variable
  --             ^ keyword
  mark_bar(x => species, y => AVG(body_mass_g GROUP BY panel) + AVG(body_mass_g GROUP BY `position`) GROUP BY ()) AS chart
  --                                                   ^ variable
  --                                                                                     ^ variable
  --                                                                                                 ^ keyword
GROUP BY region, cat;
