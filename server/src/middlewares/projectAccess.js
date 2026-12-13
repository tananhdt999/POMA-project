const Member = require('../models/Member');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * Kiểm tra vai trò của người đã đăng nhập trong dự án lấy từ `:projectId` hoặc `:id`.
 * Nếu đạt quyền yêu cầu, gắn `req.project` và `req.membership` để handler dùng lại.
 * @param {'member'|'manager'} [minRole='member'] `member` cho cả hai vai trò vào, `manager` chỉ cho quản trị dự án.
 */
function requireProjectRole(minRole = 'member') {
  return catchAsync(async (req, res, next) => {
    const projectId = req.params.projectId || req.params.id;

    const project = await Project.findById(projectId);
    if (!project) throw ApiError.notFound('Không tìm thấy dự án');

    const membership = await Member.findOne({ project: projectId, user: req.user._id });
    if (!membership) throw ApiError.forbidden('Bạn không phải thành viên của dự án này');

    if (minRole === 'manager' && membership.role !== 'manager') {
      throw ApiError.forbidden('Chỉ quản trị dự án mới được thực hiện thao tác này');
    }

    req.project = project;
    req.membership = membership;
    next();
  });
}

module.exports = { requireProjectRole };
