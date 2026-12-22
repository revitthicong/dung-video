# Dựng video dự án

Phần mềm Windows dựng video từ mô hình 3D (IFC, FBX, GLB, OBJ), ảnh render và clip AI. Mọi thứ được xử lý ngay trên máy.

**Cài đặt:** tải `DungVideo-CaiDat-….exe` ở mục [Releases](../../releases/latest). App tự kiểm tra và tải bản mới mỗi lần mở.

**Phát hành bản mới:** tăng `version` và đặt `tenBan` (tên ngắn của bản) trong `package.json` rồi đẩy lên `main`. GitHub Actions đóng gói, cài thử và chạy thử trên Windows, đạt thì mới phát hành.

**Tự đóng gói:** `npm ci && npm run build`, rồi `cd desktop && npm ci && node dong-goi.cjs`.
