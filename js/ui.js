/* UI Rendering Engine & State Management Module */

import { getSettings, getCategories, getLinks, saveLinks } from './storage.js';
import { pingService } from './widget.js';

// State Management
let currentCategoryId = 'all';
let currentSearchQuery = '';
let pingTimers = [];
let dragSourceEl = null;

// DOM Elements cache
const elements = {
  wallpaperBg: document.getElementById('wallpaper-bg'),
  categoryTabs: document.getElementById('category-tabs'),
  linksGrid: document.getElementById('links-grid'),
  searchInput: document.getElementById('search-input')
};

// === 1. ÁP DỤNG CÀI ĐẶT CHUNG (Wallpaper, Title) ===
export function applySettings() {
  const settings = getSettings();
  
  // Áp dụng tiêu đề trang web
  document.title = settings.title || "Workspace Dashboard";
  
  // Áp dụng Wallpaper (hỗ trợ cả ảnh URL và CSS Gradient)
  const wp = settings.wallpaper || "linear-gradient(135deg, #0f172a, #1e1b4b)";
  if (wp.startsWith('http') || wp.startsWith('data:image') || wp.includes('/') || wp.includes('.')) {
    elements.wallpaperBg.style.backgroundImage = `url('${wp}')`;
    elements.wallpaperBg.style.background = ''; // reset gradient
  } else {
    elements.wallpaperBg.style.background = wp;
    elements.wallpaperBg.style.backgroundImage = '';
  }
}

// === 2. VẼ TABS DANH MỤC ===
export function renderCategoryTabs() {
  const categories = getCategories();
  
  elements.categoryTabs.innerHTML = '';
  
  // Tạo tab "Tất Cả" mặc định ở đầu tiên
  const allTabBtn = document.createElement('button');
  allTabBtn.className = `tab-btn ${currentCategoryId === 'all' ? 'active' : ''}`;
  allTabBtn.setAttribute('data-category', 'all');
  allTabBtn.innerHTML = `<i data-lucide="layout-grid"></i> Tất Cả`;
  allTabBtn.addEventListener('click', () => switchCategory('all'));
  elements.categoryTabs.appendChild(allTabBtn);

  // Render các tab danh mục động
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `tab-btn ${currentCategoryId === cat.id ? 'active' : ''}`;
    btn.setAttribute('data-category', cat.id);
    btn.innerHTML = `<i data-lucide="${cat.icon || 'folder'}"></i> ${escapeHtml(cat.name)}`;
    btn.addEventListener('click', () => switchCategory(cat.id));
    elements.categoryTabs.appendChild(btn);
  });

  // Khởi tạo lại Lucide Icons cho các tab vừa render
  lucide.createIcons();
}

function switchCategory(categoryId) {
  currentCategoryId = categoryId;
  
  // Cập nhật class active cho tab
  const buttons = elements.categoryTabs.querySelectorAll('.tab-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-category') === categoryId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  renderLinksGrid();
}

// === 3. VẼ DANH SÁCH THẺ LIÊN KẾT (GRID CARDS) ===
export function renderLinksGrid(searchQuery = '') {
  currentSearchQuery = searchQuery.toLowerCase().trim();
  
  const links = getLinks();
  elements.linksGrid.innerHTML = '';
  
  // Hủy toàn bộ tiến trình ping cũ để tránh trùng lặp
  clearAllPingTimers();

  // Lọc liên kết theo tab category đang chọn & từ khóa tìm kiếm
  const filteredLinks = links.filter(link => {
    const matchesCategory = (currentCategoryId === 'all' || link.categoryId === currentCategoryId);
    
    const matchesSearch = !currentSearchQuery || 
      link.name.toLowerCase().includes(currentSearchQuery) || 
      (link.description && link.description.toLowerCase().includes(currentSearchQuery)) ||
      link.url.toLowerCase().includes(currentSearchQuery);

    return matchesCategory && matchesSearch;
  });

  if (filteredLinks.length === 0) {
    elements.linksGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <i data-lucide="help-circle" style="width: 40px; height: 40px; margin-bottom: 0.5rem; opacity: 0.5;"></i>
        <p>Không tìm thấy liên kết nào trùng khớp.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Render các card liên kết
  filteredLinks.forEach(link => {
    const card = document.createElement('a');
    card.href = link.url;
    card.target = '_blank';
    card.className = 'link-card glass-card';
    card.setAttribute('data-link-id', link.id);
    card.setAttribute('draggable', 'true');
    
    // Thêm các sự kiện kéo thả
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragover', handleDragOver);
    card.addEventListener('dragenter', handleDragEnter);
    card.addEventListener('dragleave', handleDragLeave);
    card.addEventListener('dragend', handleDragEnd);
    card.addEventListener('drop', handleDrop);
    
    // Xử lý render Icon ứng dụng
    let iconHtml = '';
    const iconValue = link.icon ? link.icon.trim() : '';
    
    if (iconValue.startsWith('http') || iconValue.startsWith('data:image')) {
      // URL ảnh trực tiếp
      iconHtml = `<img src="${iconValue}" class="link-icon-img" alt="${escapeHtml(link.name)}" onerror="this.src='https://www.google.com/s2/favicons?domain=${getDomain(link.url)}&sz=64'">`;
    } else if (iconValue && iconValue.length > 0) {
      // Tên Lucide Icon
      iconHtml = `<i data-lucide="${iconValue}" class="link-icon-fallback"></i>`;
    } else {
      // Tự động lấy Google Favicon (fallback chất lượng cao)
      const domain = getDomain(link.url);
      iconHtml = `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" class="link-icon-img" alt="${escapeHtml(link.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                  <i data-lucide="globe" class="link-icon-fallback" style="display:none;"></i>`;
    }

    // Ping status indicator html
    const pingIndicatorHtml = link.pingEnabled 
      ? `<span class="status-indicator checking" id="ping-${link.id}" title="Đang kiểm tra trạng thái..."></span>`
      : '';

    card.innerHTML = `
      <div class="link-icon-container">
        ${iconHtml}
      </div>
      <div class="link-info">
        <h3 class="link-name">${escapeHtml(link.name)}</h3>
        <p class="link-desc" title="${escapeHtml(link.description || '')}">${escapeHtml(link.description || link.url)}</p>
      </div>
      ${pingIndicatorHtml}
    `;

    elements.linksGrid.appendChild(card);
    
    // Nếu có ping, trigger ping tiến trình riêng cho card này
    if (link.pingEnabled) {
      triggerPingForLink(link);
    }
  });

  lucide.createIcons();
}

// === 4. HÀM PING DỊCH VỤ VÀ CẬP NHẬT TRẠNG THÁI ===
function triggerPingForLink(link) {
  const indicator = document.getElementById(`ping-${link.id}`);
  if (!indicator) return;

  async function runPing() {
    if (!document.getElementById(`ping-${link.id}`)) return; // Card đã bị unmount/render lại
    
    indicator.className = 'status-indicator checking';
    indicator.title = 'Đang kiểm tra...';
    
    const status = await pingService(link.url);
    
    if (!document.getElementById(`ping-${link.id}`)) return;
    
    if (status === 'online') {
      indicator.className = 'status-indicator online';
      indicator.title = 'Dịch vụ đang hoạt động';
    } else {
      indicator.className = 'status-indicator offline';
      indicator.title = 'Không thể kết nối dịch vụ';
    }
  }

  // Chạy ping ngay lập tức lần đầu
  runPing();

  // Thiết lập chu kỳ ping định kỳ (lấy từ cài đặt chung)
  const settings = getSettings();
  const interval = settings.pingInterval || 60000;
  
  const timerId = setInterval(runPing, interval);
  pingTimers.push(timerId);
}

function clearAllPingTimers() {
  pingTimers.forEach(timer => clearInterval(timer));
  pingTimers = [];
}

// Trích xuất domain từ URL
function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return url;
  }
}

// Tránh lỗi XSS
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// === CÁC HÀM XỬ LÝ KÉO THẢ (DRAG AND DROP) ===
function handleDragStart(e) {
  dragSourceEl = this;
  this.classList.add('dragging');
  
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.getAttribute('data-link-id'));
}

function handleDragOver(e) {
  if (e.preventDefault) {
    e.preventDefault();
  }
  e.dataTransfer.dropEffect = 'move';
  return false;
}

function handleDragEnter(e) {
  if (this !== dragSourceEl) {
    this.classList.add('drag-over');
  }
}

function handleDragLeave(e) {
  this.classList.remove('drag-over');
}

function handleDragEnd(e) {
  const cards = elements.linksGrid.querySelectorAll('.link-card');
  cards.forEach(card => {
    card.classList.remove('dragging');
    card.classList.remove('drag-over');
  });
  dragSourceEl = null;
}

function handleDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  
  if (this === dragSourceEl) return;
  
  const draggedId = e.dataTransfer.getData('text/plain');
  const targetId = this.getAttribute('data-link-id');
  
  if (!draggedId || !targetId || draggedId === targetId) return;
  
  const links = getLinks();
  const indexDragged = links.findIndex(l => l.id === draggedId);
  const indexTarget = links.findIndex(l => l.id === targetId);
  
  if (indexDragged !== -1 && indexTarget !== -1) {
    // Hoán đổi vị trí của link bị kéo vào trước/sau vị trí link đích
    const [draggedLink] = links.splice(indexDragged, 1);
    links.splice(indexTarget, 0, draggedLink);
    
    // Lưu thứ tự mới lên server
    saveLinks(links);
    
    // Vẽ lại grid với từ khóa tìm kiếm hiện tại nếu có
    renderLinksGrid(elements.searchInput.value);
  }
}
