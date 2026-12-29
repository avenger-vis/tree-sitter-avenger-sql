// Queries: a `FROM` clause, or a query in parentheses, and pipe operators.

import { kw, kwAsName } from "./helpers.js";

export default {
  // A query: a `FROM` clause, a query in parentheses and its alias, or a bare `SELECT`,
  // followed by pipe operators. As in avenger-sql-syntax, `((FROM t))` is a query in
  // parentheses whose query is in parentheses, and `((FROM t) + 1)` an expression.
  query: $ =>
    seq(
      choice($.from_clause, seq($.paren_query, optional($.alias)), alias($._bare_select, $.pipe_select)),
      repeat($._pipe_operator),
    ),

  // `(query)`
  paren_query: $ => seq("(", $.query, ")"),

  // `FROM source`
  from_clause: $ => seq(kw("FROM"), $._source, optional(",")),

  // `[AS] name`. `DECLARE`, `IMPORT`, `LOAD`, `ALTER`, and `INSERT` start a statement, which
  // needs no `;` before it, and are a bare alias where a later token rules out the statement.
  alias: $ => choice(seq(kw("AS"), $.column_name), seq(optional(kw("AS")), $.name), alias($._statement_word, $.name)),
  _statement_word: $ =>
    choice(
      kwAsName($, "DECLARE"),
      kwAsName($, "IMPORT"),
      kwAsName($, "LOAD"),
      kwAsName($, "ALTER"),
      kwAsName($, "INSERT"),
    ),
};
