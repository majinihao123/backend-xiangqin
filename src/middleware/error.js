module.exports = async (ctx, next) => {
  try {
    await next()
  } catch (err) {
    console.error(err)
    ctx.status = err.status || 500
    ctx.body = { code: ctx.status, message: err.message || '服务器内部错误' }
  }
}
