import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { generateRoom } from '../lib/nanoBanana';
import { searchProduct as searchSerpAPI } from '../lib/serpapi';
import { extractItemsFromImage } from '../lib/claude';
import { searchGoogleShopping } from '../lib/googleShopping';
import { Product, ProductResult } from '../types/product';

// ── Provider flag ──────────────────────────────────────────────────────────
// true  → Google Shopping (DataForSEO) first, SerpAPI as fallback
// false → SerpAPI only
const USE_GOOGLE_PRIMARY = true;
// ───────────────────────────────────────────────────────────────────────────

// ── Query optimizer ────────────────────────────────────────────────────────
const MAX_QUERIES = 8;

// Words that add noise but don't help shopping APIs find the right product
const VAGUE_TERMS = new Set([
  'nice', 'modern', 'aesthetic', 'beautiful', 'elegant', 'stylish', 'simple',
  'minimalist', 'cozy', 'trendy', 'luxurious', 'unique', 'decorative',
  'large', 'small', 'big', 'tiny', 'medium', 'tall', 'short',
  'light', 'dark', 'bright', 'neutral', 'subtle', 'bold',
  'traditional', 'classic', 'contemporary', 'industrial', 'rustic',
  'various', 'some', 'multiple', 'several', 'a', 'the', 'with', 'and',
]);

// Queries that are too generic to yield useful shopping results
const GENERIC_ITEMS = new Set([
  'furniture', 'decor', 'decoration', 'item', 'object', 'thing',
  'accessory', 'piece', 'element', 'fixture', 'hardware',
  'wall', 'floor', 'ceiling', 'window', 'door', 'room',
]);

function cleanQueries(raw: string[]): string[] {
  const cleaned = raw
    .map((q) => {
      const words = q
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '') // strip punctuation
        .split(/\s+/)
        .filter((w) => w.length > 1 && !VAGUE_TERMS.has(w));
      return words.join(' ').trim();
    })
    .filter((q) => {
      if (q.length < 4) return false;                     // too short
      if (GENERIC_ITEMS.has(q)) return false;             // too generic (whole phrase)
      const words = q.split(' ');
      if (words.every((w) => GENERIC_ITEMS.has(w))) return false; // all words generic
      return true;
    });

  // Deduplicate and cap
  const seen = new Set<string>();
  const result: string[] = [];
  for (const q of cleaned) {
    if (!seen.has(q) && result.length < MAX_QUERIES) {
      seen.add(q);
      result.push(q);
    }
  }

  console.log('[cleanQueries] raw:', raw);
  console.log('[cleanQueries] cleaned:', result);
  return result;
}
// ───────────────────────────────────────────────────────────────────────────

async function searchWithFallback(query: string): Promise<Product | null> {
  console.log(`[searchWithFallback] ▶ query: "${query}"`);
  console.log(`[searchWithFallback] trying Google Shopping...`);
  const results = await searchGoogleShopping(query);
  if (results.length > 0) {
    console.log(`[searchWithFallback] ✓ Google returned ${results.length} results for "${query}"`);
    return results[0];
  }
  console.log(`[searchWithFallback] ✗ Google returned 0 results for "${query}" — no fallback (troubleshooting mode)`);
  return null;
}

type Status =
  | 'idle'
  | 'uploading'
  | 'generating'
  | 'extracting'
  | 'searching'
  | 'saving'
  | 'done'
  | 'error';

export function useGenerate() {
  const [status, setStatus] = useState<Status>('idle');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function startGeneration(localImageUri: string, style: string, room: string = 'Living Room') {
    try {
      setError(null);

      // 1. Upload original image
      setStatus('uploading');

      const uri = localImageUri.startsWith('file://') ? localImageUri : `file://${localImageUri}`;
      console.log('[useGenerate] reading uri:', uri);
      const base64 = await readFileAsBase64(uri);
      console.log('[useGenerate] base64 length:', base64?.length);
      if (!base64) throw new Error('Failed to read image file');

      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('room-originals')
        .upload(filename, decode(base64), {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: publicUrlData } = supabase.storage
        .from('room-originals')
        .getPublicUrl(filename);

      const originalImageUrl = publicUrlData.publicUrl;

      // 2. Insert generation row
      const { data: { session } } = await supabase.auth.getSession();

      const { data: generation, error: insertError } = await supabase
        .from('generations')
        .insert({
          user_id: session?.user.id ?? '00000000-0000-0000-0000-000000000000',
          original_image_url: originalImageUrl,
          style,
          status: 'processing',
        })
        .select('id')
        .single();

      if (insertError) throw new Error(`DB insert failed: ${insertError.message}`);
      const generationId: string = generation.id;

      // 3. Generate room via NanoBanana
      setStatus('generating');

      // generateRoom returns a data URI: "data:image/jpeg;base64,..."
      const generatedDataUri = await generateRoom(originalImageUrl, style, room);

      // Extract base64 from data URI and upload directly
      const [header, generatedBase64] = generatedDataUri.split(',');
      const mimeMatch = header.match(/data:([^;]+)/);
      const mimeType = mimeMatch?.[1] ?? 'image/jpeg';
      const generatedFilename = `${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;

      const { error: genUploadError } = await supabase.storage
        .from('room-generated')
        .upload(generatedFilename, decode(generatedBase64), {
          contentType: mimeType,
          upsert: true,
        });

      if (genUploadError) throw new Error(`Generated upload failed: ${genUploadError.message}`);

      const { data: genPublicUrlData } = supabase.storage
        .from('room-generated')
        .getPublicUrl(generatedFilename);

      const generatedPublicUrl = genPublicUrlData.publicUrl;

      // 4. Update generation row
      const { error: updateError } = await supabase
        .from('generations')
        .update({ generated_image_url: generatedPublicUrl, status: 'complete' })
        .eq('id', generationId);

      if (updateError) throw new Error(`DB update failed: ${updateError.message}`);

      // 5. Extract + clean items from generated image
      setStatus('extracting');
      const rawItems = await extractItemsFromImage(generatedPublicUrl);
      const items = cleanQueries(rawItems);
      console.log(`[useGenerate] ${rawItems.length} raw → ${items.length} cleaned items`);

      // 6. Search products with dual-provider fallback
      setStatus('searching');
      const settled = await Promise.allSettled(
        items.map((query) =>
          searchWithFallback(query).then((product) => ({ query, product }))
        )
      );

      const seenNames = new Set<string>();
      const productResults: ProductResult[] = settled
        .filter(
          (r): r is PromiseFulfilledResult<ProductResult> =>
            r.status === 'fulfilled' && r.value.product !== null
        )
        .map((r) => r.value)
        .filter(({ product }) => {
          const key = product!.title.toLowerCase().trim();
          if (seenNames.has(key)) return false;
          seenNames.add(key);
          return true;
        });

      // 7. Save products to DB
      setStatus('saving');
      if (productResults.length > 0) {
        const rows = productResults
          .filter((r) => r.product !== null)
          .map((r) => ({
            generation_id: generationId,
            name: r.product!.title,
            price: r.product!.price,
            image_url: r.product!.image_url,
            buy_url: r.product!.buy_url,
            source: r.product!.source,
          }));

        if (rows.length > 0) {
          const { error: productsInsertError } = await supabase
            .from('products')
            .insert(rows);

          if (productsInsertError) {
            throw new Error(`Products insert failed: ${productsInsertError.message}`);
          }
        }
      }

      // 8. Decrement credits and increment rooms designed
      const userId = session?.user?.id;
      if (userId) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('credits_current, generations_count')
          .eq('id', userId)
          .single();

        if (profile) {
          await supabase
            .from('profiles')
            .update({
              credits_current: Math.max(0, (profile.credits_current ?? 0) - 1),
              generations_count: (profile.generations_count ?? 0) + 1,
            })
            .eq('id', userId);
        }
      }

      // 9. Done
      setGeneratedImageUrl(generatedPublicUrl);
      setProducts(productResults);
      setStatus('done');
    } catch (err: any) {
      console.error('[useGenerate] Error:', JSON.stringify(err, null, 2));
      console.error('[useGenerate] Message:', err.message);
      console.error('[useGenerate] Stack:', err.stack);
      setStatus('error');
      setError(err.message ?? 'An unexpected error occurred');
    }
  }

  return { status, generatedImageUrl, products, error, startGeneration };
}

// Read a local file URI and return its contents as a base64 string
function readFileAsBase64(uri: string): Promise<string> {
  return fetch(uri)
    .then((res) => res.blob())
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        })
    );
}

// Decode base64 string to Uint8Array for Supabase storage upload
function decode(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
