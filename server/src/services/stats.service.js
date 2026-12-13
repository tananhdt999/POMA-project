const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * UC21 (TV2) – Tổng hợp thống kê tiến độ của một dự án.
 * Kết quả gồm tổng số việc, số việc theo trạng thái và người thực hiện, tỷ lệ hoàn thành
 * từ 0 đến 1 và số việc quá hạn. Dự án chưa có công việc có tỷ lệ hoàn thành bằng 0.
 */
async function getProjectStats(projectId) {
  // Ghép tên người thực hiện từ `users` và giữ lại cả công việc chưa được giao.
  const tasks = await Task.aggregate([
    { $match: { project: new mongoose.Types.ObjectId(projectId) } },
    {
      $lookup: {
        from: 'users', localField: 'assignee', foreignField: '_id', as: 'assigneeUser',
      },
    },
    { $unwind: { path: '$assigneeUser', preserveNullAndEmptyArrays: true } },
    { $project: { status: 1, dueDate: 1, assignee: 1, fullName: '$assigneeUser.fullName' } },
  ]);

  const byStatus = { todo: 0, in_progress: 0, review: 0, done: 0 };
  const assigneeMap = new Map();
  let overdue = 0;
  const now = new Date();

  // Duyệt mỗi công việc một lần để cộng vào các nhóm trạng thái và người thực hiện.
  tasks.forEach((task) => {
    if (byStatus[task.status] !== undefined) byStatus[task.status] += 1;
    // Chỉ tính quá hạn khi có hạn chót đã qua và công việc chưa hoàn thành.
    if (task.dueDate && task.dueDate < now && task.status !== 'done') overdue += 1;

    // Nhóm theo ID để các thành viên trùng tên vẫn có số liệu riêng.
    const userId = task.assignee ? String(task.assignee) : null;
    if (!assigneeMap.has(userId)) {
      assigneeMap.set(userId, {
        userId: task.assignee || null,
        fullName: task.assignee ? task.fullName : 'Chưa giao',
        count: 0,
        done: 0,
      });
    }
    const summary = assigneeMap.get(userId);
    summary.count += 1;
    if (task.status === 'done') summary.done += 1;
  });

  const total = tasks.length;

  return { total, byStatus, completionRate: total ? byStatus.done / total : 0, overdue, byAssignee: [...assigneeMap.values()] };
}

module.exports = { getProjectStats };
