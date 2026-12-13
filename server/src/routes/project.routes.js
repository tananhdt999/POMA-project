const router = require('express').Router();
const c = require('../controllers/project.controller');
const { requireAuth } = require('../middlewares/auth');
const { requireProjectRole } = require('../middlewares/projectAccess');

// UC06–UC07 kiểm tra đăng nhập vì hai thao tác này chưa nhắm tới một dự án cụ thể.
router.get('/projects', requireAuth, c.list);
router.post('/projects', requireAuth, c.create);

// Thành viên được xem chi tiết. Chỉ quản trị dự án được cập nhật hoặc xoá dự án (UC08–UC09).
router.get('/projects/:id', requireAuth, requireProjectRole('member'), c.detail);
router.put('/projects/:id', requireAuth, requireProjectRole('manager'), c.update);
router.delete('/projects/:id', requireAuth, requireProjectRole('manager'), c.remove);

// Thành viên được xem danh sách. Chỉ quản trị dự án được mời hoặc gỡ người dùng (UC10–UC11).
router.get('/projects/:id/members', requireAuth, requireProjectRole('member'), c.members);
router.post('/projects/:id/members', requireAuth, requireProjectRole('manager'), c.addMember);
router.delete('/projects/:id/members/:uid', requireAuth, requireProjectRole('manager'), c.removeMember);

module.exports = router;
