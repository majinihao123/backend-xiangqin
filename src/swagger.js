const swaggerJsdoc = require('swagger-jsdoc')

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: '相亲手账 API',
      version: '1.0.0',
      description: '相亲手账小程序后端接口文档',
    },
    servers: [{ url: 'http://localhost:3000/api' }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        UserProfile: {
          type: 'object',
          properties: {
            id:            { type: 'integer', example: 1 },
            ownerChengwei: { type: 'string', enum: ['female', 'male', 'other'], example: 'female' },
            ownerName:     { type: 'string', example: '小红' },
            createdAt:     { type: 'string', format: 'date-time' },
          },
        },
        JournalEntry: {
          type: 'object',
          properties: {
            id:          { type: 'integer', example: 1 },
            chengweiId:  { type: 'string', example: 'gege' },
            name:        { type: 'string', example: '张三' },
            age:         { type: 'integer', nullable: true, example: 28 },
            meetDate:    { type: 'string', format: 'date', nullable: true, example: '2026-04-23' },
            notes:       { type: 'string', nullable: true, example: '聊得还不错' },
            tags:        { type: 'array', items: { type: 'string' }, example: ['高', '幽默'] },
            rating:      { type: 'integer', minimum: 1, maximum: 5, nullable: true, example: 4 },
            createdAt:   { type: 'string', format: 'date-time' },
            updatedAt:   { type: 'string', format: 'date-time' },
          },
        },
        ApiSuccess: {
          type: 'object',
          properties: {
            code:    { type: 'integer', example: 0 },
            message: { type: 'string', example: '操作成功' },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            code:    { type: 'integer', example: 400 },
            message: { type: 'string', example: '错误信息' },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
})

module.exports = spec
