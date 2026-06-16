/* Default Initial Configuration Data */

export const defaultSettings = {
  title: "BDPOC Workspace Dashboard",
  wallpaper: "linear-gradient(135deg, #0f172a, #1e1b4b, #311042)",
  searchEngine: "google",
  pingInterval: 60000 // 1 phút
};

export const defaultCategories = [
  { id: "cat-work", name: "Công Việc", icon: "briefcase" },
  { id: "cat-system", name: "Hệ Thống", icon: "server" },
  { id: "cat-tools", name: "Công Cụ", icon: "tool" },
  { id: "cat-media", name: "Giải Trí", icon: "play" }
];

export const defaultLinks = [
  {
    id: "link-gmail",
    name: "Gmail",
    url: "https://mail.google.com",
    description: "Hộp thư điện tử công việc",
    icon: "", // Để trống để tự lấy favicon
    categoryId: "cat-work",
    pingEnabled: false
  },
  {
    id: "link-github",
    name: "GitHub",
    url: "https://github.com",
    description: "Kho lưu trữ mã nguồn dự án",
    icon: "github", // sử dụng Lucide Icon tên "github"
    categoryId: "cat-work",
    pingEnabled: false
  },
  {
    id: "link-drive",
    name: "Google Drive",
    url: "https://drive.google.com",
    description: "Lưu trữ đám mây trực tuyến",
    icon: "",
    categoryId: "cat-work",
    pingEnabled: false
  },
  {
    id: "link-planka",
    name: "Planka Work Board",
    url: "http://localhost:3000",
    description: "Quản lý công việc thời gian thực",
    icon: "trello",
    categoryId: "cat-system",
    pingEnabled: true
  },
  {
    id: "link-portainer",
    name: "Portainer CE",
    url: "http://localhost:9000",
    description: "Bảng điều khiển Container Docker",
    icon: "container",
    categoryId: "cat-system",
    pingEnabled: true
  },
  {
    id: "link-speedtest",
    name: "Speedtest",
    url: "https://www.speedtest.net",
    description: "Kiểm tra băng thông mạng internet",
    icon: "gauge",
    categoryId: "cat-tools",
    pingEnabled: false
  },
  {
    id: "link-youtube",
    name: "YouTube",
    url: "https://youtube.com",
    description: "Mạng xã hội chia sẻ video",
    icon: "youtube",
    categoryId: "cat-media",
    pingEnabled: false
  }
];
