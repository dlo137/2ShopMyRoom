import { Product } from '../types/product';

const LOGIN    = process.env.EXPO_PUBLIC_DATAFORSEO_LOGIN!;
const PASSWORD = process.env.EXPO_PUBLIC_DATAFORSEO_PASSWORD!;

const MAX_RESULTS      = 8;
const INITIAL_DELAY_MS = 5000;  // wait before first poll — give DataForSEO time to process
const POLL_INTERVAL_MS = 4000;  // ms between polls
const POLL_TIMEOUT_MS  = 60000; // 60s max — async tasks can take time under load

const SHOPPABLE_TYPES = new Set([
  'google_shopping_carousel_element',
  'google_shopping_serp',
  'shopping',
  'product',
]);

function headers() {
  return {
    Authorization: `Basic ${btoa(`${LOGIN}:${PASSWORD}`)}`,
    'Content-Type': 'application/json',
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function extractItems(data: any): any[] {
  const task = data?.tasks?.[0];
  const result = task?.result;
  if (!result) return [];

  const topLevelItems: any[] = Array.isArray(result[0]?.items)
    ? result[0].items
    : Array.isArray(result)
    ? result
    : [];

  // Flatten: carousels contain nested product elements in their own .items array
  const flattened: any[] = [];
  for (const item of topLevelItems) {
    if (item.type === 'google_shopping_carousel' && Array.isArray(item.items)) {
      flattened.push(...item.items); // google_shopping_carousel_element
    } else {
      flattened.push(item); // google_shopping_serp items go in directly
    }
  }
  return flattened;
}

async function postTask(query: string): Promise<string | null> {
  const POST_URL = 'https://api.dataforseo.com/v3/merchant/google/products/task_post';
  console.log('[googleShopping] posting task for:', query);
  console.log('[googleShopping] POST url:', POST_URL);
  const res = await fetch(POST_URL, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify([{
      keyword: query,
      location_code: 2840,
      language_code: 'en',
      depth: 40,
    }]),
  });
  const data = await res.json();
  const task = data?.tasks?.[0];
  console.log('[googleShopping] task_post status:', task?.status_code, task?.status_message);
  if (!task?.id) {
    console.error('[googleShopping] no task ID — full response:', JSON.stringify(data));
    return null;
  }
  console.log('[googleShopping] task id:', task.id);
  return task.id;
}

async function pollUntilReady(taskId: string): Promise<boolean> {
  // Give DataForSEO time to start processing before first poll
  console.log(`[googleShopping] waiting ${INITIAL_DELAY_MS}ms before first poll...`);
  await sleep(INITIAL_DELAY_MS);

  const deadline = Date.now() + POLL_TIMEOUT_MS;
  let attempt = 0;

  while (Date.now() < deadline) {
    attempt++;
    console.log(`[googleShopping] poll attempt ${attempt} for task ${taskId}...`);

    const res = await fetch('https://api.dataforseo.com/v3/merchant/google/products/tasks_ready', {
      headers: headers(),
    });
    const data = await res.json();
    const readyTasks: any[] = data?.tasks?.[0]?.result ?? [];
    const readyIds = readyTasks.map((r: any) => r.id);

    console.log(`[googleShopping] ready tasks: ${readyIds.length} | contains ours: ${readyIds.includes(taskId)}`);

    if (readyIds.includes(taskId)) {
      console.log('[googleShopping] ✓ task ready after', attempt, 'poll(s)');
      return true;
    }

    await sleep(POLL_INTERVAL_MS);
  }

  console.warn(`[googleShopping] ✗ poll timed out after ${POLL_TIMEOUT_MS / 1000}s for task:`, taskId);
  return false;
}

async function fetchTaskResult(taskId: string): Promise<Product[]> {
  console.log('[googleShopping] fetching result for task:', taskId);

  // Try /advanced first, fall back to base endpoint if it 404s
  let data: any;
  for (const path of [
    `https://api.dataforseo.com/v3/merchant/google/products/task_get/advanced/${taskId}`,
    `https://api.dataforseo.com/v3/merchant/google/products/task_get/${taskId}`,
  ]) {
    const res = await fetch(path, { headers: headers() });
    data = await res.json();
    const statusCode = data?.tasks?.[0]?.status_code;
    console.log('[googleShopping] task_get status:', statusCode, '| path:', path);
    if (statusCode !== 40402) break; // 40402 = invalid path, try next
  }

  const items = extractItems(data);
  const itemTypes = [...new Set(items.map((i: any) => i.type))];
  console.log('[googleShopping] total items:', items.length, '| types found:', itemTypes);

  const shoppable = items
    .filter((i) => SHOPPABLE_TYPES.has(i.type))
    .slice(0, MAX_RESULTS);

  console.log('[googleShopping] ✓ shoppable items after filter:', shoppable.length);

  if (shoppable.length === 0 && items.length > 0) {
    console.warn('[googleShopping] ⚠ items exist but none matched SHOPPABLE_TYPES — raw types:', itemTypes);
    console.warn('[googleShopping] first item sample:', JSON.stringify(items[0]));
  }

  return shoppable.map((item): Product => ({
    title:     item.title ?? item.name ?? '',
    price:     item.price != null ? `$${item.price}` : '',
    image_url: item.product_images?.[0] ?? item.image_url ?? item.thumbnail ?? '',
    buy_url:   item.shopping_url ?? item.url ?? item.checkout_url ?? '',
    source:    'google',
  }));
}

export async function searchGoogleShopping(query: string): Promise<Product[]> {
  console.log('[googleShopping] ▶ starting search for:', query);

  try {
    if (!LOGIN || !PASSWORD) {
      console.error('[googleShopping] ✗ Missing credentials — set EXPO_PUBLIC_DATAFORSEO_LOGIN / EXPO_PUBLIC_DATAFORSEO_PASSWORD');
      return [];
    }

    const taskId = await postTask(query);
    if (!taskId) return [];

    const ready = await pollUntilReady(taskId);
    if (!ready) return [];

    return await fetchTaskResult(taskId);
  } catch (err: any) {
    console.error('[googleShopping] ✗ error for:', query, '|', err?.message ?? err);
    return [];
  }
}
