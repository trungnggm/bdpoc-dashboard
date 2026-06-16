/* Widgets & Status Ping Utilities */

// === DỒNG HỒ & NGÀY THÁNG ===
export function startClock(clockEl, dateEl, greetingEl) {
  function updateTime() {
    const now = new Date();
    
    // Cập nhật Đồng hồ (HH:MM:SS)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes}:${seconds}`;

    // Cập nhật Lời chào
    if (greetingEl) {
      greetingEl.textContent = getGreetingMessage(now.getHours());
    }

    // Cập nhật Ngày tháng (Tiếng Việt)
    const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const months = [
      'tháng 01', 'tháng 02', 'tháng 03', 'tháng 04', 'tháng 05', 'tháng 06',
      'tháng 07', 'tháng 08', 'tháng 09', 'tháng 10', 'tháng 11', 'tháng 12'
    ];
    
    const dayName = daysOfWeek[now.getDay()];
    const day = String(now.getDate()).padStart(2, '0');
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();

    dateEl.textContent = `${dayName}, ${day} ${monthName}, ${year}`;
  }

  updateTime();
  setInterval(updateTime, 1000);
}

// === LỜI CHÀO THEO GIỜ ===
function getGreetingMessage(hours) {
  if (hours >= 5 && hours < 12) {
    return 'Chào buổi sáng! 🌅';
  } else if (hours >= 12 && hours < 18) {
    return 'Chào buổi chiều! ☀️';
  } else if (hours >= 18 && hours < 22) {
    return 'Chào buổi tối! 🌙';
  } else {
    return 'Chào cú đêm! 🦉';
  }
}

// === PING KIỂM TRA TRẠNG THÁI LIÊN KẾT ===
// Do vấn đề CORS ở trình duyệt, ta sẽ cố gắng gửi request 'no-cors' 
// để kiểm tra xem máy chủ có phản hồi (bất kể mã HTTP nào nhận được)
export async function pingService(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // timeout 5 giây

  try {
    // Để kiểm tra nhanh trạng thái server, chúng ta dùng chế độ 'no-cors'
    // Điều này cho phép gửi request đi và nhận về phản hồi opaque, 
    // tránh lỗi bị chặn CORS làm nghẽn logic kiểm tra.
    await fetch(url, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return 'online';
  } catch (error) {
    clearTimeout(timeoutId);
    
    // Nếu bị hủy bỏ (Abort) hoặc lỗi kết nối, đánh dấu là offline
    if (error.name === 'AbortError') {
      console.warn(`Ping timeout cho URL: ${url}`);
    } else {
      console.warn(`Lỗi kết nối khi ping URL: ${url}`, error.message);
    }
    return 'offline';
  }
}
