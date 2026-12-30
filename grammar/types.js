// Types: a type by its name, `ARRAY<...>`, `STRUCT<...>`, and `RANGE<...>`.

import { PREC } from "./expressions.js";
import { commaSep, commaSep1, kw } from "./helpers.js";

export default {
  alias_param_list: $ => seq("<", commaSep1($.alias_param), ">"),
  alias_param: $ => seq($.name, optional(seq("=", $._type))),
  type_args: $ => seq("<", commaSep1($._type), ">"),

  generic_list: $ => seq("<", commaSep1($.generic_param), ">"),
  generic_param: $ => seq($.name, optional(seq(":", $._atom_type, repeat(seq("|", $._atom_type))))),

  _type: $ => choice($._atom_type, $.union_type),

  _atom_type: $ => choice($.named_type, $.array_type, $.struct_type, $.range_type, $.literal_type),

  // A singleton string literal type, such as `'circle'`.
  literal_type: $ => $.string,

  // A closed union of types, such as `Circle | Rect` or `'left' | 'right'`.
  union_type: $ => prec.left(6, seq($._atom_type, repeat1(seq("|", $._atom_type)))),

  // A type by its name, such as `INT64` or `STRING(10)`, or `INTERVAL`. A type can end a
  // statement, and `(` after it is its parameters, not a statement in parentheses.
  named_type: $ => choice(
    kw("INTERVAL"),
    prec.right(
      seq(
        $.name_ref,
        repeat(seq(".", $.name_ref)),
        optional(choice($.type_params, seq($.type_args, optional($.field_path)))),
      ),
    ),
  ),

  // `.field[.subfield ...]`
  field_path: $ => prec.right(repeat1(seq(".", $.name_ref))),

  // `(parameter, ...)` of a type: literals or `MAX`.
  type_params: $ => seq("(", commaSep(choice($.literal, kw("MAX"))), ")"),

  // `ARRAY<type>`
  array_type: $ => seq(kw("ARRAY"), "<", $._type, ">"),

  // `STRUCT<[name] type, ...>` or open bound `STRUCT<name type, ...>`
  struct_type: $ =>
    seq(
      kw("STRUCT"),
      "<",
      optional(
        choice(
          seq($.struct_rest, optional(",")),
          seq(
            $._struct_entry,
            repeat(seq(",", $._struct_entry)),
            optional(seq(",", $.struct_rest)),
            optional(","),
          ),
        ),
      ),
      ">",
    ),

  _struct_entry: $ => choice($.struct_field, $.struct_spread),

  // `Body.* [EXCEPT (field, ...)]`
  struct_spread: $ => seq($._atom_type, ".*", optional(seq(kw("EXCEPT"), "(", commaSep($.name_ref), ")"))),

  // Trailing `...` of an open struct bound.
  struct_rest: _ => "...",

  // `[name] type [DEFAULT expr] [OPTIONS (name = value, ...)]`
  struct_field: $ =>
    seq(
      optional($.name),
      $._type,
      optional(seq(kw("DEFAULT"), field("default", $._struct_default_expr))),
      optional($.options),
    ),
  _struct_default_expr: $ => prec.left(PREC.additive, $._expr),

  // `RANGE<type>`
  range_type: $ => seq(kw("RANGE"), "<", $._type, ">"),
};
