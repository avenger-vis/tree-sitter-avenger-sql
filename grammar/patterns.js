// Value patterns for `MATCH` and `|> MATCH`: struct destructuring, named-type patterns,
// bare type patterns, `AS` bindings, tuple patterns, or-patterns, literals, `NULL`, and `_`.

import { commaSep, kw } from "./helpers.js";

export default {
  _pattern: $ =>
    choice(
      $.or_pattern,
      $.as_pattern,
      $.struct_pattern,
      $.tuple_pattern,
      $.type_pattern,
      $.literal_pattern,
      $.null_pattern,
      $.wildcard_pattern,
    ),

  _atomic_pattern: $ =>
    choice(
      $.struct_pattern,
      $.tuple_pattern,
      $.type_pattern,
      $.literal_pattern,
      $.null_pattern,
      $.wildcard_pattern,
    ),

  // `p1 | p2 | ...`
  or_pattern: $ => prec.left(seq($._atomic_pattern, repeat1(seq("|", $._atomic_pattern)))),

  // `pattern AS name` (`|` binds tighter than `AS`)
  as_pattern: $ => seq(choice($._atomic_pattern, $.or_pattern), kw("AS"), $.name),

  // `[NamedType] { field[AS alias | : pattern], ..., ... }`
  struct_pattern: $ =>
    seq(
      optional($.named_type),
      "{",
      commaSep(choice($.struct_pattern_field, $.pattern_rest)),
      "}",
    ),

  // `field`, `field AS alias`, or `field: pattern`
  struct_pattern_field: $ =>
    seq($.name, optional(choice(seq(":", $._pattern), alias($._pattern_field_alias, $.alias)))),
  _pattern_field_alias: $ => seq(kw("AS"), $.name),

  // `...` inside a struct pattern
  pattern_rest: _ => "...",

  // `(pattern, ...)`
  tuple_pattern: $ => seq("(", commaSep($._pattern), ")"),

  // Bare type pattern: `Ready`, `INT64`, `ARRAY<INT64>`, `STRUCT<...>`, `RANGE<DATE>`
  type_pattern: $ => choice($.named_type, $.array_type, $.struct_type, $.range_type),

  // `['-'] number`, string/bytes/bool literal, or typed literal
  literal_pattern: $ =>
    choice(
      seq(optional("-"), alias($._pattern_number_literal, $.literal)),
      alias($._pattern_other_literal, $.literal),
      $.typed_literal,
    ),
  _pattern_number_literal: $ => choice($.integer, $.float),
  _pattern_other_literal: $ =>
    choice(seq($.string, repeat($.string)), seq($.bytes, repeat($.bytes)), kw("TRUE"), kw("FALSE")),

  // `NULL`
  null_pattern: _ => kw("NULL"),

  // `_`
  wildcard_pattern: _ => "_",

  // `WHERE expr` guard on a `MATCH` or `|> MATCH` arm
  match_guard: $ => seq(kw("WHERE"), field("condition", $._expr)),
};
