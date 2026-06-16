/* Main Application Bootstrapper & Global Event Listeners */

import { initStorage, getSettings, loadStateFromServer } from './storage.js';
import { startClock } from './widget.js';
import { applySettings, renderCategoryTabs, renderLinksGrid } from './ui.js';
import { setupModalListeners } from './modal.js';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchWebBtn = document.getElementById('search-web-btn');
const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const greetingEl = document.getElementById('greeting');

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Khởi tạo và nạp dữ liệu từ Server (fallback LocalStorage nếu lỗi)
  await loadStateFromServer();
  
  // 2. Áp dụng cấu hình giao diện (Title, Wallpaper)
  applySettings();
  
  // 3. Render danh mục Tabs
  renderCategoryTabs();
  
  // 4. Render danh sách các Link Cards
  renderLinksGrid();
  
  // 5. Thiết lập lắng nghe sự kiện của Modal cài đặt
  setupModalListeners();
  
  // 6. Bắt đầu chạy Widget Đồng hồ & Lời chào
  startClock(clockEl, dateEl, greetingEl);
  
  // 7. Gắn lắng nghe sự kiện cho thanh tìm kiếm thông minh
  setupSearchListeners();
  
  // Log khởi động thành công
  console.log("BDPOC Dashboard đã được khởi tạo thành công!");
});

function setupSearchListeners() {
  // Tìm kiếm lọc liên kết Real-time
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    renderLinksGrid(query);
  });

  // Sự kiện khi nhấn Enter trong ô tìm kiếm
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      performWebSearch();
    }
  });

  // Sự kiện khi bấm nút mũi tên tìm kiếm web
  searchWebBtn.addEventListener('click', () => {
    performWebSearch();
  });
}

// Chức năng chuyển hướng tìm kiếm web
function performWebSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  const settings = getSettings();
  const engine = settings.searchEngine || 'google';
  
  let searchUrl = '';
  
  switch (engine) {
    case 'duckduckgo':
      searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
      break;
    case 'bing':
      searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
      break;
    case 'google':
    default:
      searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      break;
  }
  
  // Mở tab mới để tìm kiếm web
  window.open(searchUrl, '_blank');
}
