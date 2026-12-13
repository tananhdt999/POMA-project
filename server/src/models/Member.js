const mongoose = require('mongoose');

/** Quan hệ giữa tài khoản và dự án, lưu vai trò của tài khoản trong từng dự án. */
const memberSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['manager', 'member'], default: 'member' },
  joinedAt: { type: Date, default: Date.now },
});

// Chỉ mục duy nhất ngăn một tài khoản xuất hiện nhiều lần trong cùng một dự án.
memberSchema.index({ project: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Member', memberSchema);
