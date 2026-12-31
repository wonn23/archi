import type {DataSource, EntityMetadata} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

interface Definition {
  key: string
  value: string
}

// pg_get_constraintdef와 pg_get_indexdef에서 복합 키의 열 순서도 함께 읽는다.
const catalog = `
WITH tables AS (
  SELECT c.oid, n.nspname || '.' || c.relname AS path
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname=ANY($1) AND c.relkind IN ('r','p')
    AND NOT (n.nspname='public' AND c.relname='migrations')
)
SELECT path AS key, 'table' AS value FROM tables
UNION ALL
SELECT path || '.column.' || a.attname,
  concat_ws('|',format_type(a.atttypid,a.atttypmod),
    CASE WHEN a.attnotnull THEN 'required' ELSE 'nullable' END,
    coalesce(nullif(coll.collname,'default'),''),
    CASE WHEN a.attidentity='a' THEN 'ALWAYS'
         WHEN a.attidentity='d' THEN 'BY DEFAULT'
         WHEN a.attgenerated='s' THEN 'STORED ' || pg_get_expr(d.adbin,d.adrelid)
         WHEN pg_get_expr(d.adbin,d.adrelid) LIKE 'nextval(%' THEN 'increment'
         ELSE coalesce(pg_get_expr(d.adbin,d.adrelid),'') END)
FROM tables t JOIN pg_attribute a ON a.attrelid=t.oid
LEFT JOIN pg_attrdef d ON d.adrelid=t.oid AND d.adnum=a.attnum
LEFT JOIN pg_collation coll ON coll.oid=a.attcollation
WHERE a.attnum>0 AND NOT a.attisdropped
UNION ALL
SELECT path || '.constraint.' || conname,pg_get_constraintdef(c.oid)
FROM tables t JOIN pg_constraint c ON c.conrelid=t.oid
WHERE c.contype IN ('p','u','f','c','x')
UNION ALL
SELECT path || '.index.' || i.relname,
  CASE WHEN x.indisunique THEN 'UNIQUE ' ELSE '' END ||
  split_part(pg_get_indexdef(i.oid),' USING ',2)
FROM tables t JOIN pg_index x ON x.indrelid=t.oid
JOIN pg_class i ON i.oid=x.indexrelid
WHERE NOT EXISTS (SELECT FROM pg_constraint WHERE conindid=i.oid AND contype IN ('p','u','x'))`

const names = (cols: {databaseName: string}[]) =>
  '(' + cols.map(({databaseName}) => databaseName).join(', ') + ')'

const describeEntity = (db: DataSource, meta: EntityMetadata) => {
  const {
    tablePath,
    columns,
    primaryColumns,
    uniques,
    foreignKeys,
    checks,
    exclusions,
    indices,
  } = meta
  const rows: Definition[] = [{key: tablePath, value: 'table'}]
  const add = (key: string, value: string) =>
    rows.push({key: tablePath + '.' + key, value})
  for (const column of columns) {
    const {
      databaseName,
      length,
      precision,
      scale,
      isNullable,
      isArray,
      collation,
      generationStrategy,
      generatedIdentity,
      generatedType,
      asExpression,
    } = column
    const type = db.driver.normalizeType(column)
    const size = length
      ? '(' + length + ')'
      : precision != null
        ? '(' + [precision, scale].filter((x) => x != null).join(',') + ')'
        : ''
    const generated =
      generationStrategy === 'uuid'
        ? 'gen_random_uuid()'
        : (generatedIdentity ?? generationStrategy)
    const value = generatedType
      ? generatedType + ' ' + asExpression
      : (generated ?? db.driver.normalizeDefault(column) ?? '')
    add(
      'column.' + databaseName,
      [
        type + size + (isArray ? '[]' : ''),
        isNullable ? 'nullable' : 'required',
        collation ?? '',
        value,
      ].join('|'),
    )
  }
  const constraint = (name: string, def: string) =>
    add('constraint.' + name, def)
  constraint(
    primaryColumns[0].primaryKeyConstraintName ??
      db.namingStrategy.primaryKeyName(
        meta.tableName,
        primaryColumns.map((c) => c.databaseName),
      ),
    'PRIMARY KEY ' + names(primaryColumns),
  )
  for (const {name, columns} of uniques)
    constraint(name, 'UNIQUE ' + names(columns))
  for (const {name, expression} of checks)
    constraint(name, 'CHECK (' + expression + ')')
  for (const {name, expression} of exclusions)
    constraint(name, 'EXCLUDE ' + expression)
  for (const {
    name,
    columns,
    referencedTablePath,
    referencedColumns,
    onUpdate,
    onDelete,
    deferrable,
  } of foreignKeys) {
    let value =
      'FOREIGN KEY ' +
      names(columns) +
      ' REFERENCES ' +
      referencedTablePath +
      names(referencedColumns)
    if (onUpdate && onUpdate !== 'NO ACTION') value += ' ON UPDATE ' + onUpdate
    if (onDelete && onDelete !== 'NO ACTION') value += ' ON DELETE ' + onDelete
    if (deferrable) value += ' DEFERRABLE ' + deferrable
    constraint(name, value)
  }
  for (const {name, isUnique, type, columns, where} of indices) {
    add(
      'index.' + name,
      (isUnique ? 'UNIQUE ' : '') +
        (type ?? 'btree') +
        ' ' +
        names(columns) +
        (where ? ' WHERE ' + where : ''),
    )
  }
  return rows
}

// 글자마다 싸인 괄호의 깊이. 괄호 자신도 안쪽으로 세고, 따옴표 안의 글자는 0이 되지 않게 한다
const depthsOf = (sql: string): number[] => {
  let depth = 0
  let isQuoted = false
  return sql.split('').map((char) => {
    if (char === "'") isQuoted = !isQuoted
    if (isQuoted) return depth + 1
    if (char === '(') depth += 1
    const current = depth
    if (char === ')') depth -= 1
    return current
  })
}

const findLogicalOperators = (sql: string) => {
  const depths = depthsOf(sql)
  return [...sql.matchAll(/ (?:AND|OR) /g)].filter(
    ({index}) => depths[index] === 0,
  )
}

// 전체를 싼 괄호와 AND·OR로 잇는 조건 하나를 싼 괄호만 벗긴다. a AND (b OR c)처럼 뜻이 달라지는 괄호는 남긴다
const stripParentheses = (sql: string): string => {
  const text = sql.trim()
  const isWrapped =
    text.startsWith('(') && depthsOf(text).every((depth) => depth > 0)
  if (isWrapped) return stripParentheses(text.slice(1, -1))
  const operators = findLogicalOperators(text)
  if (operators.length === 0) return text
  const strip = (part: string) => {
    const stripped = stripParentheses(part)
    const isCompound = findLogicalOperators(stripped).length > 0
    return isCompound ? '(' + stripped + ')' : stripped
  }
  let start = 0
  let result = ''
  for (const {index, 0: operator} of operators) {
    result += strip(text.slice(start, index)) + operator
    start = index + operator.length
  }
  return result + strip(text.slice(start))
}

// PostgreSQL은 조건식을 저장할 때 IN을 = ANY로 바꾸고 형 변환과 괄호를 붙인다
const normalizeCondition = (sql: string) =>
  stripParentheses(
    sql
      .replace(/::text\b(?!\[)/g, '')
      .replace(/= ANY \(ARRAY\[([^\]]*)\]\)/g, 'IN ($1)'),
  )

// 뜻이 같은데 PostgreSQL이 다르게 적는 표기만 정규화한다.
const normalize = ({key, value}: Definition) => {
  const sql = value
    .replace(/"([a-zA-Z_][a-zA-Z_0-9]*)"/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
  if (sql.startsWith('CHECK '))
    return 'CHECK (' + normalizeCondition(sql.slice('CHECK '.length)) + ')'
  if (key.includes('.index.')) {
    const [target, condition] = sql.split(/ WHERE (.*)/)
    return condition ? target + ' WHERE ' + normalizeCondition(condition) : sql
  }
  if (!key.includes('.column.')) return sql
  return (
    sql
      // 확장이 만든 타입(vector)에는 스키마가 붙는다
      .replace(/^public\./, '')
      // 방식을 적지 않은 identity는 TypeORM이 BY DEFAULT로 만든다
      .replace(/\|identity$/, '|BY DEFAULT')
      .replace(/::(jsonb|text|character varying)$/, '')
      .replace(/\|'(-?\d+)'$/, '|$1')
  )
}

export const compareDefinitions = (
  expected: Definition[],
  actual: Definition[],
) => {
  const remaining = new Map(actual.map((row) => [row.key, normalize(row)]))
  const differences: string[] = []
  for (const row of expected) {
    const {key} = row
    const value = remaining.get(key)
    if (value !== normalize(row))
      differences.push(
        key + ' · 엔티티 ' + normalize(row) + ' · DB ' + (value ?? '없음'),
      )
    remaining.delete(key)
  }
  for (const key of remaining.keys()) differences.push(key + ' · 엔티티 없음')
  return differences
}

export const checkEntities = async (db: DataSource) =>
  db.transaction('REPEATABLE READ', async (manager) => {
    await manager.query('SET TRANSACTION READ ONLY')
    await manager.query('SET LOCAL search_path=pg_catalog')
    const rows = await manager.query<Definition[]>(catalog, [['public']])
    const all = db.entityMetadatas
    const differences = compareDefinitions(
      all.flatMap((meta) => describeEntity(db, meta)),
      rows,
    )
    DatabaseConfigError.assert(
      all.length && !differences.length,
      '엔티티 불일치\n' + differences.join('\n'),
    )
    for (const {target, columns} of all) {
      await manager
        .getRepository(target)
        .createQueryBuilder('sample')
        .select(columns.map(({propertyName}) => 'sample.' + propertyName))
        .limit(1)
        .getMany()
    }
    return {
      tables: all.length,
      columns: all.flatMap((m) => m.columns).length,
      foreignKeys: all.flatMap((m) => m.foreignKeys).length,
      primaryKeys: all.length,
      uniques: all.flatMap((m) => m.uniques).length,
      checks: all.flatMap((m) => m.checks).length,
      exclusions: all.flatMap((m) => m.exclusions).length,
      indices: all.flatMap((m) => m.indices).length,
      definitions: rows.length,
    }
  })
