// Types: a type by its name, `ARRAY<...>`, `STRUCT<...>`, and `RANGE<...>`.

import { commaSep, commaSep1, kw } from "./helpers.js";

export default {
  alias_param_list: $ => seq("<", commaSep1($.alias_param), ">"),
  alias_param: $ => seq($.name, optional(seq("=", $._type))),
  type_args: $ => seq("<", commaSep1($._type), ">"),

  generic_list: $ => seq("<", commaSep1($.generic_param), ">"),
  generic_param: $ => seq($.name, optional(seq(":", $._type, repeat(seq("|", $._type))))),

  _type: $ => choice($.named_type, $.array_type, $.struct_type, $.range_type),

  // A type by its name, such as `INT64` or `STRING(10)`, or `INTERVAL`. A type can end a
  // statement, and `(` after it is its parameters, not a statement in parentheses.
  named_type: $ => choice(
    kw("INTERVAL"),
    prec.right(seq($.name_ref, repeat(seq(".", $.name_ref)), optional(choice($.type_params, $.type_args)))),
  ),

  // `(parameter, ...)` of a type: literals or `MAX`.
  type_params: $ => seq("(", commaSep(choice($.literal, kw("MAX"))), ")"),

  // `ARRAY<type>`
  array_type: $ => seq(kw("ARRAY"), "<", $._type, ">"),

  // `STRUCT<[name] type, ...>`
  struct_type: $ => seq(kw("STRUCT"), "<", commaSep($.struct_field), ">"),

  // `[name] type`
  struct_field: $ => seq(optional($.name), $._type),

  // `RANGE<type>`
  range_type: $ => seq(kw("RANGE"), "<", $._type, ">"),
};
