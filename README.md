# Poma – Web Project Manager

Phần mềm quản lý dự án và công việc nhóm. Đồ án Thực tập tốt nghiệp.

Công nghệ: React (Vite) + Node.js/Express + MongoDB, chạy hoàn toàn trên máy cá nhân.

---

## 1. Cài đặt môi trường trên macOS

```bash
# Node.js 20
brew install nvm
nvm install 20 && nvm use 20

# MongoDB Community
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community    # khởi động, chạy nền

# Công cụ (tuỳ chọn)
brew install --cask mongodb-compass visual-studio-code postman
```

Kiểm tra MongoDB đã chạy: `brew services list` phải thấy `mongodb-community  started`.

## 2. Chạy dự án

Mở **2 cửa sổ Terminal**.

**Terminal 1 – máy chủ:**
```bash
cd server
cp .env.example .env
npm install
npm run seed      # tạo dữ liệu mẫu, chỉ chạy lần đầu
npm run dev       # http://localhost:5100
```

**Terminal 2 – giao diện:**
```bash
cd client
npm install
npm run dev       # http://localhost:5173
```

Mở trình duyệt vào http://localhost:5173

## 3. Tài khoản mẫu

| Email | Mật khẩu | Vai trò |
|---|---|---|
| admin@poma.vn | 123456 | Quản trị hệ thống |
| anh@poma.vn | 123456 | Quản trị dự án (dự án mẫu) |
| oanh@poma.vn | 123456 | Thành viên |
| bach@poma.vn | 123456 | Thành viên |

## 4. Phân công module

Nhóm có 3 thành viên, chia theo khối lượng công việc thực tế:

| Thành viên | Phụ trách | Tệp chính |
|---|---|---|
| TV1 | Xác thực (UC01–05) + Bình luận (UC18–20) | `services/auth.service.js`, `services/comment.service.js`, `pages/auth/*`, khung bình luận trong `pages/task/TaskDetail.jsx` |
| TV2 | Dự án & thành viên (UC06–11) + Thống kê (UC21) | [Các tệp và API do TV2 thực hiện](#phần-tv2---dự-án-thành-viên-và-thống-kê) |
| TV3 | Công việc (UC12–17) | `services/task.service.js`, `controllers/task.controller.js`, `pages/board/*` |

Module Quản lý công việc tuy ít use case hơn nhưng phức tạp nhất (Kanban kéo thả, bộ lọc đa
tiêu chí, ràng buộc quyền theo vai trò) nên được giao trọn cho một người.

### Phần TV2 - Dự án, thành viên và thống kê

[Mã nguồn POMA trên GitHub](https://github.com/tananhdt999/POMA-project)

| Use case | Chức năng | API |
|---|---|---|
| UC06 | Xem và lọc danh sách dự án theo tên hoặc trạng thái | `GET /api/projects` |
| UC07 | Tạo dự án và cấp quyền quản trị cho người tạo | `POST /api/projects` |
| UC08 | Sửa thông tin, thời gian và trạng thái dự án | `PUT /api/projects/:id` |
| UC09 | Xoá dự án sau khi xác nhận bằng tên dự án | `DELETE /api/projects/:id` |
| UC10 | Thêm tài khoản vào dự án theo email và vai trò | `POST /api/projects/:id/members` |
| UC11 | Gỡ thành viên và bỏ phân công công việc của họ trong dự án | `DELETE /api/projects/:id/members/:uid` |
| UC21 | Xem tỷ lệ hoàn thành, việc quá hạn và biểu đồ theo trạng thái, người thực hiện | `GET /api/projects/:id/stats` |

| Tệp | Vai trò trong phần TV2 |
|---|---|
| [ProjectList.jsx](client/src/pages/projects/ProjectList.jsx) | Giao diện danh sách, bộ lọc, biểu mẫu tạo/sửa và hộp thoại xác nhận xoá dự án. |
| [Members.jsx](client/src/pages/projects/Members.jsx) | Hiển thị danh sách thành viên và gọi API mời hoặc gỡ thành viên. Dùng API chi tiết dự án để biết vai trò của người dùng hiện tại. |
| [Stats.jsx](client/src/pages/stats/Stats.jsx) | Hiển thị các chỉ số tiến độ, biểu đồ tròn theo trạng thái và biểu đồ cột theo người thực hiện bằng Recharts. |
| [project.service.js](server/src/services/project.service.js) | Xử lý nghiệp vụ dự án và thành viên, kiểm tra dữ liệu đầu vào và cập nhật MongoDB. |
| [stats.service.js](server/src/services/stats.service.js) | Tổng hợp công việc theo dự án, đếm số việc quá hạn, tính tỷ lệ hoàn thành và nhóm kết quả theo người thực hiện. |
| [project.controller.js](server/src/controllers/project.controller.js) | Nhận dữ liệu HTTP, gọi service và trả kết quả cho API dự án và thành viên. |
| [project.routes.js](server/src/routes/project.routes.js) | Khai báo API dự án, API thành viên và quyền cần có cho từng thao tác. |
| [comment.routes.js](server/src/routes/comment.routes.js) và [comment.controller.js](server/src/controllers/comment.controller.js) | Phần liên quan đến TV2 là tuyến `GET /api/projects/:id/stats` và hàm `stats` gọi service thống kê. |
| [projectAccess.js](server/src/middlewares/projectAccess.js) | Kiểm tra tư cách thành viên và vai trò quản trị dự án trước khi cho phép truy cập. |
| [Project.js](server/src/models/Project.js) và [Member.js](server/src/models/Member.js) | Định nghĩa dữ liệu dự án, vai trò thành viên và chỉ mục ngăn trùng thành viên trong cùng dự án. |

## 5. Quy ước làm việc nhóm

```bash
git checkout develop
git pull
git checkout -b feature/task-module     # nhánh riêng cho module của mình
# ... code ...
git add . && git commit -m "feat(task): them API tao cong viec"
git push -u origin feature/task-module
# Tạo Pull Request vào develop, nhờ một thành viên khác xem xét trước khi gộp
```

Quy ước đặt tên commit: `feat`, `fix`, `docs`, `refactor`, `test` kèm tên module.
