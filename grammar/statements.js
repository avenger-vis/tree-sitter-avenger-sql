// A script and a module share statement rules. The language server checks
// which statements and visibility modifiers each context allows.

import { commaSep, commaSep1, kw, kwAsName } from "./helpers.js";

// Script declarations are local. A module can give a declaration a scope.
const create = $ =>
  seq(
    kw("CREATE"),
    optional(seq(kw("OR"), kw("REPLACE"))),
    optional(field("scope", choice(kw("PUBLIC"), kw("PRIVATE")))),
  );

// A statement. Statements need no `;` between them, so a statement in parentheses could follow
// one that ends in a list, a type, or an expression; as in avenger-sql-syntax, `(` there continues
// the statement, so every statement is right-associative.
const withOptions = ($, body) => choice(seq($.options, body), seq(body, optional($.options)));

const stmt = (...parts) => prec.right(seq(...parts));

// `IF NOT EXISTS`
const ifNotExists = () => optional(seq(kw("IF"), kw("NOT"), kw("EXISTS")));

export default {
  // A leading MODULE statement identifies a module in an .av.sql file.
  source_file: $ => optional(choice($.module, $.script)),

  // A script: statements separated by `;`.
  script: $ => repeat1(seq($._stmt, optional(";"))),

  // A module: its `MODULE` statement, and the statements after it.
  module: $ => seq($.module_stmt, optional(";"), repeat(seq($._stmt, optional(";")))),

  _stmt: $ =>
    choice(
      $.query,
      $.import_stmt,
      $.import_stylesheet_stmt,
      $.declare_stmt,
      $.set_stmt,
      $.insert_stmt,
      $.create_table_stmt,
      $.create_stream_stmt,
      $.create_function_stmt,
      $.create_component_stmt,
      $.create_constant_stmt,
      $.create_type_stmt,
      $.create_external_table_stmt,
      $.create_view_stmt,
      $.create_schema_stmt,
      $.load_data_stmt,
      $.alter_table_stmt,
      $.alter_view_stmt,
    ),

  // `MODULE path [OPTIONS (...)]`
  module_stmt: $ => stmt(kw("MODULE"), $.path, optional($.options)),

  // `IMPORT [PUBLIC] MODULE path[.*] [AS alias] [OPTIONS (...)]`. `PUBLIC` and a path that ends
  // with `.*`, which imports all of a module's items, are beyond GoogleSQL. avenger-sql-syntax
  // checks that a `PUBLIC` import is in a module and that a `.*` takes no alias.
  import_stmt: $ =>
    stmt(
      kw("IMPORT"),
      optional(field("scope", kw("PUBLIC"))),
      kw("MODULE"),
      $.path,
      optional(field("all", ".*")),
      optional($.alias),
      optional($.options),
    ),

  // A stylesheet path is a literal with exactly one string.
  import_stylesheet_stmt: $ =>
    stmt(kw("IMPORT"), kw("STYLESHEET"), alias($._stylesheet_path, $.literal)),
  _stylesheet_path: $ => $.string,

  // `DECLARE names [type] [OPTIONS (...)] [DEFAULT value] [WITH STREAM [REDUCE lambda]]`. The
  // names take no trailing comma, since a type can follow them. After the names, `OPTIONS` is the
  // keyword, not a type's name, because Tree-sitter lexes a keyword wherever it is valid.
  declare_stmt: $ =>
    stmt(
      kw("DECLARE"),
      field("name", $.name),
      repeat(seq(",", field("name", $.name))),
      optional($._type),
      optional($.options),
      optional(seq(kw("DEFAULT"), $._expr)),
      optional($.with_stream_clause),
    ),

  // `WITH STREAM [REDUCE lambda]`
  with_stream_clause: $ =>
    prec.right(seq(kw("WITH"), kw("STREAM"), optional(seq(kw("REDUCE"), $.lambda_arg)))),

  // `SET name = value [OPTIONS (...)]`, or `SET (names) = value [OPTIONS (...)]`. The options are
  // an extension of GoogleSQL, as in avenger-sql-syntax's SetStmt: they hold the schedule of the
  // statement, which the analysis checks.
  set_stmt: $ =>
    stmt(kw("SET"), choice($.name_ref, $.name_list), "=", $._expr, optional($.options)),

  // `INSERT [INTO] name [(columns)] [OPTIONS (...)] (VALUES (...), ... | query) [OPTIONS (...)]`
  insert_stmt: $ =>
    stmt(
      kw("INSERT"),
      optional(kw("INTO")),
      field("name", $.path),
      optional($.name_list),
      withOptions($, choice($.values_clause, $.query)),
    ),

  // `VALUES (expr, ...), ...`
  values_clause: $ => seq(kw("VALUES"), $.values_row, repeat(seq(",", $.values_row))),

  // `(expr, ...)`
  values_row: $ => seq("(", commaSep($._expr), ")"),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] TABLE [IF NOT EXISTS] name [(columns)] [OPTIONS (...)] [AS query]`
  create_table_stmt: $ =>
    stmt(
      create($),
      kw("TABLE"),
      ifNotExists(),
      field("name", alias($._table_path, $.path)),
      optional($.column_list),
      optional($.options),
      optional(seq(kw("AS"), $.query)),
    ),

  // `CREATE STREAM name (columns)` or `CREATE STREAM name AS query`.
  create_stream_stmt: $ =>
    stmt(
      create($),
      kw("STREAM"),
      ifNotExists(),
      field("name", $.path),
      optional($.column_list),
      optional(seq(kw("AS"), $.query)),
    ),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] [AGGREGATE | TABLE] FUNCTION [IF NOT EXISTS] name (parameters)
  // [OVER window] [RETURNS type] [OPTIONS (...)] AS body [OPTIONS (...)]`
  create_function_stmt: $ =>
    stmt(
      create($),
      optional(choice(kw("AGGREGATE"), kw("TABLE"))),
      kw("FUNCTION"),
      ifNotExists(),
      field("name", $.path),
      optional($.generic_list),
      $.param_list,
      optional($.caller_window),
      optional($.returns_clause),
      choice(
        withOptions($, $.function_body),
        seq($.js_language, withOptions($, $.js_function_body)),
        seq($.wasm_language, withOptions($, $.wasm_function_body)),
      ),
    ),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] {COMPONENT | TOOL | MARK} [IF NOT EXISTS] name
  // (parameters) [OPTIONS (...)] BEGIN statements END`, beyond GoogleSQL. avenger-sql-syntax
  // checks the statements of the body, and that the last one is a query.
  create_component_stmt: $ =>
    stmt(
      create($),
      choice(kw("COMPONENT"), kw("TOOL"), kw("MARK")),
      ifNotExists(),
      field("name", $.path),
      optional($.generic_list),
      $.param_list,
      optional($.options),
      $.component_body,
    ),

  // `BEGIN statements END`: the body of a component, tool, or mark, statements separated by `;`.
  component_body: $ => seq(kw("BEGIN"), repeat(seq($._stmt, optional(";"))), kw("END")),

  // `OVER name` of a window function: the name by which its body reads the window of a call.
  // avenger-sql's analysis checks that an aggregate or a table function takes none.
  caller_window: $ => seq(kw("OVER"), $.name),

  create_type_stmt: $ =>
    stmt(create($), kw("TYPE"), field("name", $.path), optional($.alias_param_list), kw("AS"), $._type, optional($.options)),

  // A module constant may carry a description.
  create_constant_stmt: $ =>
    stmt(create($), kw("CONSTANT"), ifNotExists(), field("name", $.path), "=", $._expr, optional($.options)),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] EXTERNAL TABLE [IF NOT EXISTS] name [(columns)]
  // [WITH PARTITION COLUMNS [(columns)]] OPTIONS (...)`
  create_external_table_stmt: $ =>
    stmt(
      create($),
      kw("EXTERNAL"),
      kw("TABLE"),
      ifNotExists(),
      field("name", alias($._table_path, $.path)),
      optional($.column_list),
      optional($.partition_columns),
      $.options,
    ),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] [RECURSIVE] VIEW [IF NOT EXISTS] name [OPTIONS (...)] AS query`
  create_view_stmt: $ =>
    stmt(
      create($),
      optional(kw("RECURSIVE")),
      kw("VIEW"),
      ifNotExists(),
      field("name", alias($._table_path, $.path)),
      optional($.options),
      kw("AS"),
      $.query,
    ),

  // `CREATE [OR REPLACE] [PUBLIC | PRIVATE] SCHEMA [IF NOT EXISTS] name [OPTIONS (...)]`
  create_schema_stmt: $ =>
    stmt(create($), kw("SCHEMA"), ifNotExists(), field("name", $.path), optional($.options)),

  // `LOAD DATA {OVERWRITE | INTO} name [(columns)] [OPTIONS (...)] FROM FILES (...)
  // [WITH PARTITION COLUMNS [(columns)]]`
  load_data_stmt: $ =>
    stmt(
      kw("LOAD"),
      kw("DATA"),
      field("mode", choice(kw("OVERWRITE"), kw("INTO"))),
      field("name", alias($._table_path, $.path)),
      optional($.column_list),
      optional($.options),
      $.from_files,
      optional($.partition_columns),
    ),

  // `FROM FILES (name = value, ...)`: the options of the files that a `LOAD DATA` reads.
  from_files: $ => seq(kw("FROM"), kw("FILES"), "(", commaSep($.option_entry), ")"),

  // `WITH PARTITION COLUMNS [(columns)]`: the columns of the keys of a Hive layout's paths.
  // Right-associative, as the statements are, since it can end one.
  partition_columns: $ => prec.right(seq(kw("WITH"), kw("PARTITION"), kw("COLUMNS"), optional($.column_list))),

  // `(name type [NOT NULL] [OPTIONS (...)], ...)`
  column_list: $ => seq("(", commaSep($.column_def), ")"),

  // `name type [NOT NULL] [OPTIONS (...)]`
  column_def: $ => seq($.name, $._type, optional(seq(kw("NOT"), kw("NULL"))), optional($.options)),

  // `ALTER TABLE name ALTER COLUMN column SET OPTIONS (...), ...`, in a module, the one
  // action of GoogleSQL's `ALTER TABLE` that avenger-sql takes. Its actions take no trailing
  // comma.
  alter_table_stmt: $ =>
    stmt(
      kw("ALTER"),
      kw("TABLE"),
      field("name", alias($._table_path, $.path)),
      $.alter_column,
      repeat(seq(",", $.alter_column)),
    ),

  // `ALTER VIEW name ALTER COLUMN column SET OPTIONS (...), ...`, in a module, which sets
  // the options of the columns of a view as `ALTER TABLE` sets those of a table.
  alter_view_stmt: $ =>
    stmt(
      kw("ALTER"),
      kw("VIEW"),
      field("name", alias($._table_path, $.path)),
      $.alter_column,
      repeat(seq(",", $.alter_column)),
    ),

  // `ALTER COLUMN column SET OPTIONS (...)`
  alter_column: $ => seq(kw("ALTER"), kw("COLUMN"), field("name", $.name_ref), kw("SET"), $.options),

  // `OPTIONS (name = value, ...)`
  options: $ => seq(kw("OPTIONS"), "(", commaSep($.option_entry), ")"),

  // `name = value`. As in GoogleSQL, an option's name can also be `HASH`, `PROTO` or `PARTITION`.
  option_entry: $ => seq(alias($._option_name, $.name), "=", $._expr),
  _option_name: $ =>
    choice($.identifier, $.quoted_identifier, ...["HASH", "PROTO", "PARTITION"].map(word => kwAsName($, word))),

  // `(parameter, ...)`
  param_list: $ => seq("(", commaSep($.parameter), ")"),

  // `[IN | OUT | INOUT] name type [DEFAULT value] [COLUMN | NOT AGGREGATE] [OPTIONS (...)]`. The mode
  // belongs to a component's parameter, as avenger-sql-syntax checks. avenger-sql's analysis
  // checks the options, `description` and `values`.
  parameter: $ =>
    seq(
      optional(field("mode", choice(kw("IN"), kw("OUT"), kw("INOUT")))),
      choice($.name, alias($._mode_name, $.name)),
      $._param_type,
      optional(seq(kw("DEFAULT"), $._expr)),
      optional(choice(kw("COLUMN"), seq(kw("NOT"), kw("AGGREGATE")))),
      optional($.options),
    ),

  // `OUT` and `INOUT` are also the names of parameters, as in `(out INT64)`, where the token
  // after them rules out a mode.
  _mode_name: $ => choice(kwAsName($, "OUT"), kwAsName($, "INOUT")),

  _param_type: $ =>
    choice(
      $._type,
      $.any_type,
      $.any_table,
      $.selector_type,
      $.output_name_type,
      $.stream_type,
      $.measure_type,
    ),

  // `ANY TYPE` and `ANY TABLE`
  any_type: $ => seq(kw("ANY"), kw("TYPE")),
  any_table: $ => seq(kw("ANY"), kw("TABLE")),

  // `STREAM (col1 TYPE, ...)`
  stream_type: $ => prec(1, seq(kw("STREAM"), $.column_list)),

  // `MEASURE<T>` or `MEASURE<ANY TYPE>`
  measure_type: $ => prec(1, seq(kw("MEASURE"), "<", choice($._type, $.any_type), ">")),

  // `TABLE<name type, ...>`
  // TABLE<...> in RETURNS is a schema, even for a single unnamed type.
  table_type: $ => prec(1, seq(kw("TABLE"), "<", commaSep(choice($.struct_field, $.return_star, $.named_result)), ">")),
  return_star: $ => seq($.name_ref, ".", "*", optional($.except_list)),
  named_result: $ => seq($.column_name, $._type),
  column_name: $ => prec(1, seq(kw("COLUMN"), "(", $.name_ref, ")")),
  columns_ref: $ => prec(1, seq(kw("COLUMNS"), "(", $.name_ref, ")")),
  selector_type: $ =>
    prec(1, seq(choice(kw("COLUMN"), kw("COLUMNS")), optional(seq("<", $._type, ">")), optional(seq(kw("OF"), $.name_ref)))),
  output_name_type: _ => prec(1, seq(kw("COLUMN"), kw("NAME"))),
  js_language: _ => seq(kw("LANGUAGE"), kw("JS")),
  wasm_language: _ => seq(kw("LANGUAGE"), kw("WASM")),
  js_function_body: $ => seq(kw("AS"), choice($.js_inline, $.js_file)),
  js_inline: $ => $.string,
  js_file: $ => seq(kw("FILE"), $.string),
  wasm_function_body: $ => seq(kw("AS"), kw("FILE"), $.string),

  // `RETURNS type`, or `RETURNS TABLE<...>` of a table function.
  returns_clause: $ => seq(kw("RETURNS"), choice($._type, $.table_type)),

  // `AS (expression)` of a function, or `AS query` of a table function.
  function_body: $ => seq(kw("AS"), choice(seq("(", $._expr, ")"), $.query)),
};
