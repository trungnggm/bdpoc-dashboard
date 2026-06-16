/* Modal Control & Data Management Forms Module */

import {
  getSettings, saveSettings,
  getCategories, saveCategories,
  getLinks, saveLinks,
  exportConfigJSON, importConfigJSON
} from './storage.js';

import { renderLinksGrid, renderCategoryTabs, applySettings } from './ui.js';

// DOM Elements
const elements = {
  settingsModal: document.getElementById('settings-modal'),
  settingsTriggerBtn: document.getElementById('settings-trigger-btn'),
  modalCloseBtn: document.getElementById('modal-close-btn'),
  
  modalTabBtns: document.querySelectorAll('.modal-tab-btn'),
  modalTabContents: document.querySelectorAll('.modal-tab-content'),
  
  // Tables
  linksTable: document.getElementById('links-list-table'),
  categoriesTable: document.getElementById('categories-list-table'),
  
  // Forms Settings General
  settingsForm: document.getElementById('general-settings-form'),
  settingsTitle: document.getElementById('settings-title'),
  settingsWallpaper: document.getElementById('settings-wallpaper'),
  settingsEngine: document.getElementById('settings-engine'),
  settingsPingInterval: document.getElementById('settings-ping-interval'),
  
  // Backup buttons
  exportBtn: document.getElementById('export-backup-btn'),
  importTrigger: document.getElementById('import-backup-trigger'),
  importFile: document.getElementById('import-backup-file'),
  
  // Sub-modal Link
  linkModal: document.getElementById('link-form-modal'),
  linkForm: document.getElementById('link-form'),
  linkModalTitle: document.getElementById('link-modal-title'),
  linkIdInput: document.getElementById('link-id'),
  linkNameInput: document.getElementById('link-name'),
  linkUrlInput: document.getElementById('link-url'),
  linkDescInput: document.getElementById('link-description'),
  linkCategorySelect: document.getElementById('link-category'),
  linkIconInput: document.getElementById('link-icon'),
  linkPingCheckbox: document.getElementById('link-ping'),
  addLinkBtn: document.getElementById('add-link-btn'),
  linkCancelBtn: document.getElementById('link-form-cancel'),
  linkCloseBtn: document.getElementById('link-modal-close-btn'),

  // Sub-modal Category
  categoryModal: document.getElementById('category-form-modal'),
  categoryForm: document.getElementById('category-form'),
  categoryModalTitle: document.getElementById('category-modal-title'),
  categoryIdInput: document.getElementById('category-id'),
  categoryNameInput: document.getElementById('category-name'),
  categoryIconInput: document.getElementById('category-icon'),
  addCategoryBtn: document.getElementById('add-category-btn'),
  categoryCancelBtn: document.getElementById('category-form-cancel'),
  categoryCloseBtn: document.getElementById('category-modal-close-btn')
};

// Đăng ký toàn bộ event cho modal
export function setupModalListeners() {
  // 1. Mở/Đóng modal chính
  elements.settingsTriggerBtn.addEventListener('click', () => {
    openSettingsModal();
  });
  
  elements.modalCloseBtn.addEventListener('click', () => {
    closeModal(elements.settingsModal);
  });

  // Đóng modal khi bấm ra ngoài vùng container
  elements.settingsModal.addEventListener('click', (e) => {
    if (e.target === elements.settingsModal) closeModal(elements.settingsModal);
  });
  elements.linkModal.addEventListener('click', (e) => {
    if (e.target === elements.linkModal) closeModal(elements.linkModal);
  });
  elements.categoryModal.addEventListener('click', (e) => {
    if (e.target === elements.categoryModal) closeModal(elements.categoryModal);
  });

  // 2. Chuyển đổi tab trong modal chính
  elements.modalTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-modal-tab');
      
      elements.modalTabBtns.forEach(b => b.classList.remove('active'));
      elements.modalTabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');

      // Refresh lại table khi vào tab
      if (tabId === 'tab-links') renderManagementLinks();
      if (tabId === 'tab-categories') renderManagementCategories();
    });
  });

  // 3. Form Cài đặt chung
  elements.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const settings = {
      title: elements.settingsTitle.value.trim() || "Workspace Dashboard",
      wallpaper: elements.settingsWallpaper.value.trim(),
      searchEngine: elements.settingsEngine.value,
      pingInterval: parseInt(elements.settingsPingInterval.value) || 60000
    };
    saveSettings(settings);
    applySettings();
    alert("Đã lưu cài đặt hệ thống!");
    closeModal(elements.settingsModal);
  });

  // 4. Backup Export/Import
  elements.exportBtn.addEventListener('click', () => {
    exportConfigJSON();
  });

  elements.importTrigger.addEventListener('click', () => {
    elements.importFile.click();
  });

  elements.importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
      const result = importConfigJSON(event.target.result);
      if (result.success) {
        alert("Khôi phục cấu hình thành công! Trang web sẽ tải lại.");
        window.location.reload();
      } else {
        alert(`Lỗi import: ${result.error}`);
      }
    };
    reader.readAsText(file);
  });

  // === LINK CRUD EVENT LISTENERS ===
  elements.addLinkBtn.addEventListener('click', () => {
    openLinkModal();
  });
  elements.linkCancelBtn.addEventListener('click', () => closeModal(elements.linkModal));
  elements.linkCloseBtn.addEventListener('click', () => closeModal(elements.linkModal));
  
  elements.linkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveLinkFormData();
  });

  // === CATEGORY CRUD EVENT LISTENERS ===
  elements.addCategoryBtn.addEventListener('click', () => {
    openCategoryModal();
  });
  elements.categoryCancelBtn.addEventListener('click', () => closeModal(elements.categoryModal));
  elements.categoryCloseBtn.addEventListener('click', () => closeModal(elements.categoryModal));

  elements.categoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveCategoryFormData();
  });
}

function openSettingsModal() {
  elements.settingsModal.classList.add('active');
  
  // Load settings hiện tại vào form
  const settings = getSettings();
  elements.settingsTitle.value = settings.title || '';
  elements.settingsWallpaper.value = settings.wallpaper || '';
  elements.settingsEngine.value = settings.searchEngine || 'google';
  elements.settingsPingInterval.value = settings.pingInterval || 60000;

  // Render danh sách trong tab mặc định
  renderManagementLinks();
  
  // Tái thiết lập active tab về tab đầu tiên
  elements.modalTabBtns.forEach(b => b.classList.remove('active'));
  elements.modalTabContents.forEach(c => c.classList.remove('active'));
  elements.modalTabBtns[0].classList.add('active');
  elements.modalTabContents[0].classList.add('active');
}

function closeModal(modalEl) {
  modalEl.classList.remove('active');
}

// === QUẢN LÝ RENDER TABLE LIÊN KẾT ===
function renderManagementLinks() {
  const links = getLinks();
  const categories = getCategories();
  
  elements.linksTable.innerHTML = '';
  
  if (links.length === 0) {
    elements.linksTable.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Chưa có liên kết nào. Hãy thêm mới!</td></tr>`;
    return;
  }

  links.forEach(link => {
    const category = categories.find(c => c.id === link.categoryId);
    const catName = category ? category.name : 'Không xác định';
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(link.name)}</strong><br><small style="color: var(--text-muted);">${escapeHtml(link.description || '')}</small></td>
      <td><span class="btn btn-sm btn-secondary" style="height: 24px; padding: 0 10px; font-size: 11px;">${escapeHtml(catName)}</span></td>
      <td><a href="${link.url}" target="_blank" style="color: var(--primary); text-decoration: none; word-break: break-all;">${escapeHtml(link.url)}</a></td>
      <td>${link.pingEnabled ? '<span style="color: var(--success);">Đang bật</span>' : '<span style="color: var(--text-muted);">Tắt</span>'}</td>
      <td class="actions-col">
        <div class="action-buttons-group">
          <button class="btn-icon edit-link-btn" data-id="${link.id}" title="Sửa">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn-icon btn-icon-danger delete-link-btn" data-id="${link.id}" title="Xóa">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    
    // Gắn sự kiện cho các nút Edit/Delete
    tr.querySelector('.edit-link-btn').addEventListener('click', () => openLinkModal(link));
    tr.querySelector('.delete-link-btn').addEventListener('click', () => deleteLink(link.id));

    elements.linksTable.appendChild(tr);
  });
  
  lucide.createIcons();
}

// === QUẢN LÝ RENDER TABLE DANH MỤC ===
function renderManagementCategories() {
  const categories = getCategories();
  const links = getLinks();
  
  elements.categoriesTable.innerHTML = '';
  
  categories.forEach(cat => {
    const linkCount = links.filter(l => l.categoryId === cat.id).length;
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="table-cell-icon">
          <i data-lucide="${escapeHtml(cat.icon || 'folder')}"></i>
        </div>
      </td>
      <td><strong>${escapeHtml(cat.name)}</strong></td>
      <td>${linkCount} liên kết</td>
      <td class="actions-col">
        <div class="action-buttons-group">
          <button class="btn-icon edit-cat-btn" data-id="${cat.id}" title="Sửa">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn-icon btn-icon-danger delete-cat-btn" data-id="${cat.id}" title="Xóa">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    
    // Gắn sự kiện sửa/xóa danh mục
    tr.querySelector('.edit-cat-btn').addEventListener('click', () => openCategoryModal(cat));
    tr.querySelector('.delete-cat-btn').addEventListener('click', () => deleteCategory(cat.id));

    elements.categoriesTable.appendChild(tr);
  });
  
  lucide.createIcons();
}

// === SUB-MODAL LINK: THÊM / SỬA ===
function openLinkModal(link = null) {
  // Cập nhật tùy chọn danh mục trong select box
  const categories = getCategories();
  elements.linkCategorySelect.innerHTML = '';
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat.id;
    option.textContent = cat.name;
    elements.linkCategorySelect.appendChild(option);
  });

  if (link) {
    elements.linkModalTitle.textContent = "Chỉnh Sửa Liên Kết";
    elements.linkIdInput.value = link.id;
    elements.linkNameInput.value = link.name;
    elements.linkUrlInput.value = link.url;
    elements.linkDescInput.value = link.description || '';
    elements.linkCategorySelect.value = link.categoryId;
    elements.linkIconInput.value = link.icon || '';
    elements.linkPingCheckbox.checked = !!link.pingEnabled;
  } else {
    elements.linkModalTitle.textContent = "Thêm Liên Kết Mới";
    elements.linkForm.reset();
    elements.linkIdInput.value = '';
  }

  elements.linkModal.classList.add('active');
}

function saveLinkFormData() {
  const id = elements.linkIdInput.value;
  const name = elements.linkNameInput.value.trim();
  const url = elements.linkUrlInput.value.trim();
  const description = elements.linkDescInput.value.trim();
  const categoryId = elements.linkCategorySelect.value;
  const icon = elements.linkIconInput.value.trim();
  const pingEnabled = elements.linkPingCheckbox.checked;

  const links = getLinks();

  if (id) {
    // Sửa
    const idx = links.findIndex(l => l.id === id);
    if (idx !== -1) {
      links[idx] = { ...links[idx], name, url, description, categoryId, icon, pingEnabled };
    }
  } else {
    // Thêm mới
    const newLink = {
      id: `link-${Date.now()}`,
      name,
      url,
      description,
      categoryId,
      icon,
      pingEnabled
    };
    links.push(newLink);
  }

  saveLinks(links);
  closeModal(elements.linkModal);
  renderManagementLinks();
  
  // Render lại màn hình chính
  renderLinksGrid();
}

function deleteLink(id) {
  if (confirm("Bạn có chắc chắn muốn xóa liên kết này không?")) {
    const links = getLinks().filter(l => l.id !== id);
    saveLinks(links);
    renderManagementLinks();
    renderLinksGrid();
  }
}

// === SUB-MODAL CATEGORY: THÊM / SỬA ===
function openCategoryModal(cat = null) {
  if (cat) {
    elements.categoryModalTitle.textContent = "Chỉnh Sửa Danh Mục";
    elements.categoryIdInput.value = cat.id;
    elements.categoryNameInput.value = cat.name;
    elements.categoryIconInput.value = cat.icon || 'folder';
  } else {
    elements.categoryModalTitle.textContent = "Thêm Danh Mục Mới";
    elements.categoryForm.reset();
    elements.categoryIdInput.value = '';
    elements.categoryIconInput.value = 'folder';
  }

  elements.categoryModal.classList.add('active');
}

function saveCategoryFormData() {
  const id = elements.categoryIdInput.value;
  const name = elements.categoryNameInput.value.trim();
  const icon = elements.categoryIconInput.value.trim() || 'folder';

  const categories = getCategories();

  if (id) {
    // Sửa danh mục
    const idx = categories.findIndex(c => c.id === id);
    if (idx !== -1) {
      categories[idx] = { ...categories[idx], name, icon };
    }
  } else {
    // Thêm mới danh mục
    const newCat = {
      id: `cat-${Date.now()}`,
      name,
      icon
    };
    categories.push(newCat);
  }

  saveCategories(categories);
  closeModal(elements.categoryModal);
  renderManagementCategories();
  
  // Cập nhật lại UI chính
  renderCategoryTabs();
  renderLinksGrid();
}

function deleteCategory(id) {
  // Kiểm tra xem danh mục có chứa link không
  const links = getLinks();
  const hasLinks = links.some(l => l.categoryId === id);
  
  if (hasLinks) {
    alert("Không thể xóa danh mục này vì vẫn còn các liên kết thuộc danh mục. Vui lòng chuyển các liên kết sang danh mục khác hoặc xóa chúng trước!");
    return;
  }

  if (confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
    const categories = getCategories().filter(c => c.id !== id);
    saveCategories(categories);
    renderManagementCategories();
    renderCategoryTabs();
  }
}

// Helper escape HTML
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
