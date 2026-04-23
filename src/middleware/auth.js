const jwt = require('jsonwebtoken')

module.exports = async (ctx, next) => {
  const token = ctx.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    ctx.status = 401
    ctx.body = { code: 401, message: '未登录' }
    return
  }
  try {
    ctx.state.user = jwt.verify(token, process.env.JWT_SECRET)
    await next()
  } catch {
    ctx.status = 401
    ctx.body = { code: 401, message: 'token 无效或已过期' }
  }
}
