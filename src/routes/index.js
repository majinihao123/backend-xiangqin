const Router = require('@koa/router')
const auth = require('../middleware/auth')
const userCtrl = require('../controllers/user')
const journalCtrl = require('../controllers/journal')

const router = new Router({ prefix: '/api' })

// ─── 用户 ────────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /user/login:
 *   post:
 *     tags: [用户]
 *     summary: 登录 / 注册
 *     description: 传入 openid 自动注册或登录，返回 JWT token。开发阶段直接传模拟 openid，生产环境由微信 code 换取。
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [openid]
 *             properties:
 *               openid:
 *                 type: string
 *                 example: "dev_abc123"
 *     responses:
 *       200:
 *         description: 登录成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:       { type: string }
 *                     initialized: { type: boolean, description: "是否已完成扉页初始化" }
 *                     profile:     { $ref: '#/components/schemas/UserProfile' }
 *       400:
 *         description: 参数错误
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 */
router.post('/user/login', userCtrl.login)

/**
 * @openapi
 * /user/init:
 *   post:
 *     tags: [用户]
 *     summary: 扉页初始化（盖章）
 *     description: 首次使用时选择身份，调用后不可再次修改。
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [owner_chengwei]
 *             properties:
 *               owner_chengwei:
 *                 type: string
 *                 enum: [female, male, other]
 *                 example: "female"
 *               owner_name:
 *                 type: string
 *                 example: "小红"
 *     responses:
 *       200:
 *         description: 初始化成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data: { $ref: '#/components/schemas/UserProfile' }
 *       400:
 *         description: 身份已初始化或参数错误
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 *       401:
 *         description: 未登录
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 */
router.post('/user/init', auth, userCtrl.init)

/**
 * @openapi
 * /user/profile:
 *   get:
 *     tags: [用户]
 *     summary: 获取个人信息
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data: { $ref: '#/components/schemas/UserProfile' }
 *   put:
 *     tags: [用户]
 *     summary: 更新昵称
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [owner_name]
 *             properties:
 *               owner_name:
 *                 type: string
 *                 example: "小红"
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiSuccess' }
 */
router.get('/user/profile', auth, userCtrl.getProfile)
router.put('/user/profile', auth, userCtrl.updateProfile)

// ─── 手账记录 ─────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /journals:
 *   get:
 *     tags: [手账记录]
 *     summary: 获取记录列表
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [created_at, meet_date, rating], default: created_at }
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:     { type: array, items: { $ref: '#/components/schemas/JournalEntry' } }
 *                     total:    { type: integer }
 *                     page:     { type: integer }
 *                     pageSize: { type: integer }
 *   post:
 *     tags: [手账记录]
 *     summary: 新建记录
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [chengweiId, name]
 *             properties:
 *               chengweiId: { type: string, example: "gege" }
 *               name:       { type: string, example: "张三" }
 *               age:        { type: integer, example: 28 }
 *               meetDate:   { type: string, format: date, example: "2026-04-23" }
 *               notes:      { type: string, example: "聊得不错" }
 *               tags:       { type: array, items: { type: string }, example: ["高", "幽默"] }
 *               rating:     { type: integer, minimum: 1, maximum: 5, example: 4 }
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data: { $ref: '#/components/schemas/JournalEntry' }
 */
router.get('/journals', auth, journalCtrl.list)
router.post('/journals', auth, journalCtrl.create)

/**
 * @openapi
 * /journals/{id}:
 *   get:
 *     tags: [手账记录]
 *     summary: 获取单条记录
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data: { $ref: '#/components/schemas/JournalEntry' }
 *       404:
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 *   put:
 *     tags: [手账记录]
 *     summary: 更新记录
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               chengweiId: { type: string }
 *               name:       { type: string }
 *               age:        { type: integer }
 *               meetDate:   { type: string, format: date }
 *               notes:      { type: string }
 *               tags:       { type: array, items: { type: string } }
 *               rating:     { type: integer, minimum: 1, maximum: 5 }
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code: { type: integer, example: 0 }
 *                 data: { $ref: '#/components/schemas/JournalEntry' }
 *   delete:
 *     tags: [手账记录]
 *     summary: 删除记录
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiSuccess' }
 */
router.get('/journals/:id', auth, journalCtrl.detail)
router.put('/journals/:id', auth, journalCtrl.update)
router.delete('/journals/:id', auth, journalCtrl.remove)

module.exports = router
