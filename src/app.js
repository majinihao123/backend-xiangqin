require('dotenv').config()
const Koa = require('koa')
const cors = require('@koa/cors')
const bodyParser = require('koa-bodyparser')
const { koaSwagger } = require('koa2-swagger-ui')
const errorMiddleware = require('./middleware/error')
const router = require('./routes')
const spec = require('./swagger')

const app = new Koa()

app.use(cors())
app.use(errorMiddleware)
app.use(bodyParser())

// Swagger UI：访问 http://localhost:3000/docs
app.use(
  koaSwagger({
    routePrefix: '/docs',
    swaggerOptions: { spec },
  })
)

app.use(router.routes())
app.use(router.allowedMethods())

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`服务启动成功 http://localhost:${PORT}`)
  console.log(`接口文档    http://localhost:${PORT}/docs`)
})
