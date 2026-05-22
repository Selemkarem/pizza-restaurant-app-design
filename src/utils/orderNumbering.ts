// === Daily Order Numbering System ===
// Each day starts fresh from #1
// Format: ORD-2026-01-15-005 (means: 5th order on Jan 15, 2026)

const STORAGE_KEY = 'elwesam_order_counter';

interface DailyCounter {
  date: string; // YYYY-MM-DD
  count: number;
}

function getCurrentDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get the next daily order number (auto-resets each day)
 * Returns: { dailyNumber, fullOrderId }
 * Example: { dailyNumber: 5, fullOrderId: "#5 - 2026-01-15" }
 */
export function getNextDailyOrderNumber(): { dailyNumber: number; orderId: string; displayId: string } {
  const today = getCurrentDateKey();

  let counter: DailyCounter = { date: today, count: 0 };

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: DailyCounter = JSON.parse(stored);
      // Reset counter if it's a new day
      if (parsed.date === today) {
        counter = parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  // Increment counter
  counter.count += 1;
  counter.date = today;

  // Save back
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counter));
  } catch {
    // Ignore storage errors
  }

  // Format the order ID
  const dailyNumber = counter.count;
  const orderId = `ORD-${today}-${String(dailyNumber).padStart(3, '0')}`; // ORD-2026-01-15-005
  const displayId = `#${dailyNumber}`; // for short display: "#5"

  return { dailyNumber, orderId, displayId };
}

/**
 * Get today's total order count (current count from counter)
 */
export function getTodayOrderCount(): number {
  const today = getCurrentDateKey();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: DailyCounter = JSON.parse(stored);
      if (parsed.date === today) return parsed.count;
    }
  } catch {}
  return 0;
}

/**
 * Extract daily number from an order ID
 * Example: "ORD-2026-01-15-005" → 5
 */
export function extractDailyNumber(orderId: string): number | null {
  const match = orderId.match(/-(\d{3})$/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Extract short display ID
 * Example: "ORD-2026-01-15-005" → "#5"
 */
export function getShortOrderId(orderId: string): string {
  const num = extractDailyNumber(orderId);
  return num !== null ? `#${num}` : orderId.slice(-6);
}

/**
 * Get the date from an order ID
 * Example: "ORD-2026-01-15-005" → "2026-01-15"
 */
export function extractOrderDate(orderId: string): string | null {
  const match = orderId.match(/ORD-(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

/**
 * Check if order is from today
 */
export function isOrderFromToday(orderId: string): boolean {
  const orderDate = extractOrderDate(orderId);
  return orderDate === getCurrentDateKey();
}

/**
 * Format order ID for display
 * Examples:
 * - Today's order: "#5 - اليوم"
 * - Yesterday: "#3 - أمس"
 * - Older: "#2 - 12 يناير"
 */
export function formatOrderIdDisplay(orderId: string): { short: string; date: string } {
  const num = extractDailyNumber(orderId);
  const orderDateStr = extractOrderDate(orderId);

  const short = num !== null ? `#${num}` : orderId.slice(-6);

  if (!orderDateStr) return { short, date: '' };

  const orderDate = new Date(orderDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const diffDays = Math.floor((today.getTime() - orderDate.getTime()) / 86400000);

  let date: string;
  if (diffDays === 0) date = 'اليوم';
  else if (diffDays === 1) date = 'أمس';
  else if (diffDays < 7) date = `منذ ${diffDays} أيام`;
  else {
    const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    date = `${orderDate.getDate()} ${arabicMonths[orderDate.getMonth()]}`;
  }

  return { short, date };
}
