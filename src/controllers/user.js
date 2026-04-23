const jwt = require('jsonwebtoken')
const pool = require('../db')

// 登录/注册（微信 code 换 openid，开发阶段直接传 openid 模拟）
exports.login = async (ctx) => {
  const { openid } = ctx.request.body
  if (!openid) ctx.throw(400, 'openid 不能为空')

  const [rows] = await pool.query('SELECT * FROM users WHERE openid = ?', [openid])
  let user = rows[0]

  if (!user) {
    // 新用户，先注册一条空记录（身份待初始化）
    const [result] = await pool.query(
      'INSERT INTO users (openid, owner_chengwei) VALUES (?, ?)',
      [openid, 'other']
    )
    const [newRows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId])
    user = newRows[0]
  }

  const token = jwt.sign(
    { id: user.id, openid: user.openid },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )

  ctx.body = {
    code: 0,
    data: {
      token,
      initialized: !!user.owner_chengwei && user.owner_chengwei !== 'other',
      profile: formatUser(user),
    },
  }
}

// 初始化身份（扉页盖章）
exports.init = async (ctx) => {
  const { owner_chengwei, owner_name } = ctx.request.body
  const userId = ctx.state.user.id

  if (!['female', 'male', 'other'].includes(owner_chengwei)) {
    ctx.throw(400, 'owner_chengwei 无效')
  }

  const [existing] = await pool.query(
    'SELECT owner_chengwei FROM users WHERE id = ?',
    [userId]
  )
  if (existing[0]?.owner_chengwei && existing[0].owner_chengwei !== 'other') {
    ctx.throw(400, '身份已初始化，不可修改')
  }

  await pool.query(
    'UPDATE users SET owner_chengwei = ?, owner_name = ? WHERE id = ?',
    [owner_chengwei, owner_name || '', userId]
  )

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId])
  ctx.body = { code: 0, data: formatUser(rows[0]) }
}

// 获取个人信息
exports.getProfile = async (ctx) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [ctx.state.user.id])
  if (!rows[0]) ctx.throw(404, '用户不存在')
  ctx.body = { code: 0, data: formatUser(rows[0]) }
}

// 更新昵称
exports.updateProfile = async (ctx) => {
  const { owner_name } = ctx.request.body
  await pool.query('UPDATE users SET owner_name = ? WHERE id = ?', [owner_name, ctx.state.user.id])
  ctx.body = { code: 0, message: '更新成功' }
}

function formatUser(u) {
  return {
    id: u.id,
    ownerChengwei: u.owner_chengwei,
    ownerName: u.owner_name,
    createdAt: u.created_at,
  }
}
