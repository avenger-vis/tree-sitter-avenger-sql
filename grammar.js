// The Tree-sitter grammar of avenger-sql, the subset of GoogleSQL that avenger-sql-syntax
// parses. The named nodes are the nodes of avenger-sql-syntax's `sql.ungram`, in snake case.

import expressions from "./grammar/expressions.js";
import { caseInsensitive } from "./grammar/helpers.js";
import { RESERVED } from "./grammar/keywords.js";
import lexical from "./grammar/lexical.js";
import matchRecognize from "./grammar/match_recognize.js";
import patterns from "./grammar/patterns.js";
import pipes from "./grammar/pipes.js";
import queries from "./grammar/queries.js";
import sources from "./grammar/sources.js";
import statements from "./grammar/statements.js";
import types from "./grammar/types.js";

export default grammar({
  name: "avenger_sql",

  // GoogleSQL's whitespace, including the Unicode spaces of avenger-sql-syntax's lexer.
  extras: $ => [/[ \t\n\r\x08\x0b\x0c  -   　]/, $.comment, $.doc_comment, $.hint],

  externals: $ => [$._string_start, $._bytes_start, $._string_chars, $.escape_sequence, $._string_end],

  word: $ => $.identifier,

  // GoogleSQL's reserved keywords never lex as an `identifier`, even where the keyword is not
  // valid. Each is a token of the grammar, because every keyword is an argument's name.
  reserved: {
    global: _ => RESERVED.map(caseInsensitive),
  },

  // The prefixes that two readings share, which a later token decides.
  conflicts: $ => [
    // In `f((x, y) -> x)`, the arrow distinguishes parameters from a tuple.
    [$.name_ref, $._lambda_name],
    // `INTERVAL (x) DAY` is an interval, and `INTERVAL(x)` a call.
    [$.interval_expr, $._reserved_call_name],
    // `(SELECT (x) AS a)` is a parenthesized bare SELECT query, and `(select(&brush))` / `(select(x))` a call.
    [$._bare_select, $._reserved_call_name],
    // After `ORDER BY k,` or `PARTITION BY k,`, `RANGE` starts an item, as `RANGE(1, 2)`, or
    // the window's frame.
    [$.order_by],
    [$.partition_by],
    // In `MATCH_RECOGNIZE`, after a trailing comma of `MEASURES`, `AFTER` or `PATTERN` starts a
    // measure or the next clause.
    [$.measures],
    // Before `DECLARE`, `IMPORT`, or `LOAD`, an optional alias is that word, or a statement
    // starts, since statements need no `;` between them.
    [$.query],
    [$.select_item],
    [$.aggregate_item],
    [$.group_item],
    [$.with_offset],
    [$.pivot_clause],
    [$.unpivot_clause],
    [$.weight],
    [$.match_recognize_clause],
    // After a source, `PIVOT` or `UNPIVOT` is an alias, or starts a clause when `(` or
    // `INCLUDE` or `EXCLUDE` follows it.
    [$.table_source],
    [$.subquery_source],
    [$.unnest_source],
    [$.group_rows_source],
    [$.tvf_source],
    // `OUT` or `INOUT` at the start of a parameter is its mode, or its name when a type follows.
    [$.parameter, $._mode_name],
    // `MATCH` starts a `MATCH ... WHEN ... END` expression, or is a name where no `WHEN` follows.
    [$.match_expr, $.name_ref],
  ],

  supertypes: $ => [
    $._stmt,
    $._param_type,
    $._expr,
    $._type,
    $._source,
    $._pipe_operator,
    $._select_entry,
    $._argument,
    $._in_set,
    $._join_condition,
    $._grouping_item,
    $._pattern_term,
    $._pattern,
  ],

  rules: {
    ...statements,
    ...queries,
    ...sources,
    ...pipes,
    ...matchRecognize,
    ...patterns,
    ...expressions,
    ...types,
    ...lexical,
  },
});
