const projectService = require('../services/project.service');
const catchAsync = require('../utils/catchAsync');

/** Điều phối yêu cầu HTTP cho nghiệp vụ dự án và thành viên (TV2, UC06–UC11). */

/** UC06 – GET /api/projects. Dùng ID từ phiên đăng nhập và bộ lọc từ query. */
const list = catchAsync(async (req, res) => {
  const data = await projectService.listMyProjects(req.user._id, req.query);
  res.json({ success: true, data });
});

/** UC07 – POST /api/projects. Đọc dữ liệu từ body và trả HTTP 201 khi tạo thành công. */
const create = catchAsync(async (req, res) => {
  const data = await projectService.createProject(req.user._id, req.body);
  res.status(201).json({ success: true, message: 'Tạo dự án thành công', data });
});

/** GET /api/projects/:id. Ghép thông tin dự án với vai trò do middleware xác định. */
const detail = catchAsync(async (req, res) => {
  const data = await projectService.getProject(req.params.id);
  res.json({ success: true, data: { ...data.toObject(), myRole: req.membership.role } });
});

/** UC08 – PUT /api/projects/:id. Chuyển ID và các trường cần sửa cho service xử lý. */
const update = catchAsync(async (req, res) => {
  const data = await projectService.updateProject(req.params.id, req.body);
  res.json({ success: true, message: 'Cập nhật dự án thành công', data });
});

/** UC09 – DELETE /api/projects/:id. Đọc tên xác nhận từ `req.body.confirmName`. */
const remove = catchAsync(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.body.confirmName);
  res.json({ success: true, message: 'Xoá dự án thành công' });
});

/** GET /api/projects/:id/members. Trả danh sách thành viên của dự án theo ID. */
const members = catchAsync(async (req, res) => {
  const data = await projectService.listMembers(req.params.id);
  res.json({ success: true, data });
});

/** UC10 – POST /api/projects/:id/members. Nhận email và vai trò, trả bản ghi mới với HTTP 201. */
const addMember = catchAsync(async (req, res) => {
  const data = await projectService.addMember(req.params.id, req.body.email, req.body.role);
  res.status(201).json({ success: true, message: 'Mời thành viên thành công', data });
});

/** UC11 – DELETE /api/projects/:id/members/:uid. `:uid` là ID tài khoản bị gỡ. */
const removeMember = catchAsync(async (req, res) => {
  await projectService.removeMember(req.params.id, req.params.uid);
  res.json({ success: true, message: 'Đã gỡ thành viên khỏi dự án' });
});

module.exports = { list, create, detail, update, remove, members, addMember, removeMember };
