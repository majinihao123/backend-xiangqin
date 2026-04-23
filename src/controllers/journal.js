const pool = require('../db')

// 获取列表（支持分页、按评分/日期排序）
exports.list = async (ctx) => {
  const userId = ctx.state.user.id
  const { page = 1, pageSize = 20, sort = 'created_at' } = ctx.query
  const offset = (page - 1) * pageSize
  const allowedSort = ['created_at', 'meet_date', 'rating']
  const orderBy = allowedSort.includes(sort) ? sort : 'created_at'

  const [rows] = await pool.query(
    `SELECT * FROM journals WHERE user_id = ? ORDER BY ${orderBy} DESC LIMIT ? OFFSET ?`,
    [userId, Number(pageSize), Number(offset)]
  )
  const [[{ total }]] = await pool.query(
    'SELECT COUNT(*) AS total FROM journals WHERE user_id = ?',
    [userId]
  )

  ctx.body = { code: 0, data: { list: rows.map(format), total, page: Number(page), pageSize: Number(pageSize) } }
}

// 获取单条
exports.detail = async (ctx) => {
  const [rows] = await pool.query(
    'SELECT * FROM journals WHERE id = ? AND user_id = ?',
    [ctx.params.id, ctx.state.user.id]
  )
  if (!rows[0]) ctx.throw(404, '记录不存在')
  ctx.body = { code: 0, data: format(rows[0]) }
}

// 新建
exports.create = async (ctx) => {
  const userId = ctx.state.user.id
  const { chengweiId, name, age, meetDate, notes, tags, rating } = ctx.request.body
  if (!chengweiId || !name) ctx.throw(400, 'chengweiId 和 name 不能为空')

  const [result] = await pool.query(
    `INSERT INTO journals (user_id, chengwei_id, name, age, meet_date, notes, tags, rating)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, chengweiId, name, age || null, meetDate || null, notes || null, JSON.stringify(tags || []), rating || null]
  )
  const [rows] = await pool.query('SELECT * FROM journals WHERE id = ?', [result.insertId])
  ctx.body = { code: 0, data: format(rows[0]) }
}

// 更新
exports.update = async (ctx) => {
  const { chengweiId, name, age, meetDate, notes, tags, rating } = ctx.request.body
  const [existing] = await pool.query(
    'SELECT id FROM journals WHERE id = ? AND user_id = ?',
    [ctx.params.id, ctx.state.user.id]
  )
  if (!existing[0]) ctx.throw(404, '记录不存在')

  await pool.query(
    `UPDATE journals SET chengwei_id=?, name=?, age=?, meet_date=?, notes=?, tags=?, rating=? WHERE id=?`,
    [chengweiId, name, age || null, meetDate || null, notes || null, JSON.stringify(tags || []), rating || null, ctx.params.id]
  )
  const [rows] = await pool.query('SELECT * FROM journals WHERE id = ?', [ctx.params.id])
  ctx.body = { code: 0, data: format(rows[0]) }
}

// 删除
exports.remove = async (ctx) => {
  const [existing] = await pool.query(
    'SELECT id FROM journals WHERE id = ? AND user_id = ?',
    [ctx.params.id, ctx.state.user.id]
  )
  if (!existing[0]) ctx.throw(404, '记录不存在')
  await pool.query('DELETE FROM journals WHERE id = ?', [ctx.params.id])
  ctx.body = { code: 0, message: '删除成功' }
}

function format(j) {
  return {
    id: j.id,
    chengweiId: j.chengwei_id,
    name: j.name,
    age: j.age,
    meetDate: j.meet_date,
    notes: j.notes,
    tags: typeof j.tags === 'string' ? JSON.parse(j.tags) : (j.tags || []),
    rating: j.rating,
    createdAt: j.created_at,
    updatedAt: j.updated_at,
  }
}
