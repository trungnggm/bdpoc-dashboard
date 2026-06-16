/* LocalStorage Data Access Layer & Backup System */

import { defaultSettings, defaultCategories, defaultLinks } from './config.js';

// Khởi tạo state cache cục bộ
let appState = {
  settings: { ...defaultSettings },
  categories: [ ...defaultCategories ],
  links: [ ...defaultLinks ]
};

// Hàm tải toàn bộ trạng thái từ Server
export async function loadStateFromServer() {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }
    const data = await response.json();
    if (data.settings && data.categories && data.links) {
      appState = data;
      console.log("Đã tải dữ liệu thành công từ Server!");
      return true;
    }
  } catch (error) {
    console.warn("Không thể kết nối Server, sử dụng LocalStorage làm fallback:", error);
    // Fallback sang LocalStorage nếu không kết nối được server
    loadStateFromLocalStorage();
  }
  return false;
}

// Fallback nạp dữ liệu từ LocalStorage
function loadStateFromLocalStorage() {
  try {
    const s = localStorage.getItem('dashboard_settings');
    const c = localStorage.getItem('dashboard_categories');
    const l = localStorage.getItem('dashboard_links');
    
    if (s) appState.settings = JSON.parse(s);
    if (c) appState.categories = JSON.parse(c);
    if (l) appState.links = JSON.parse(l);
  } catch (e) {
    console.error("Lỗi nạp LocalStorage fallback:", e);
  }
}

// Hàm ghi toàn bộ trạng thái lên Server
export async function saveStateToServer() {
  try {
    const response = await fetch('/api/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(appState)
    });
    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }
    const resData = await response.json();
    if (resData.success) {
      // Lưu song song vào LocalStorage phòng trường hợp offline
      saveStateToLocalStorage();
      return true;
    }
  } catch (error) {
    console.error("Lỗi đồng bộ dữ liệu lên Server:", error);
    // Trong trường hợp lỗi, ta vẫn lưu vào LocalStorage cục bộ để giữ lại thay đổi của user
    saveStateToLocalStorage();
  }
  return false;
}

// Ghi dữ liệu vào LocalStorage cục bộ
function saveStateToLocalStorage() {
  try {
    localStorage.setItem('dashboard_settings', JSON.stringify(appState.settings));
    localStorage.setItem('dashboard_categories', JSON.stringify(appState.categories));
    localStorage.setItem('dashboard_links', JSON.stringify(appState.links));
  } catch (e) {
    console.error("Lỗi ghi LocalStorage:", e);
  }
}

// Khởi tạo kho lưu trữ ban đầu nếu trống
export function initStorage() {
  loadStateFromLocalStorage();
}

// === SETTINGS ===
export function getSettings() {
  return appState.settings;
}

export function saveSettings(settings) {
  appState.settings = settings;
  saveStateToServer(); // Chạy ngầm bất đồng bộ
}

// === CATEGORIES ===
export function getCategories() {
  return appState.categories;
}

export function saveCategories(categories) {
  appState.categories = categories;
  saveStateToServer(); // Chạy ngầm bất đồng bộ
}

// === LINKS ===
export function getLinks() {
  return appState.links;
}

export function saveLinks(links) {
  appState.links = links;
  saveStateToServer(); // Chạy ngầm bất đồng bộ
}

// === BACKUP EXPORT ===
export function exportConfigJSON() {
  const data = {
    settings: getSettings(),
    categories: getCategories(),
    links: getLinks(),
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `bdpoc_dashboard_backup_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// === BACKUP IMPORT ===
export function importConfigJSON(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    
    // Kiểm tra cấu trúc hợp lệ tối thiểu
    if (!parsed.settings || !parsed.categories || !parsed.links) {
      throw new Error("File cấu hình không hợp lệ. Thiếu các trường chính.");
    }

    appState.settings = parsed.settings;
    appState.categories = parsed.categories;
    appState.links = parsed.links;
    
    // Đồng bộ lên server ngay lập tức
    saveStateToServer();
    
    return { success: true };
  } catch (error) {
    console.error("Lỗi import cấu hình:", error);
    return { success: false, error: error.message };
  }
}
