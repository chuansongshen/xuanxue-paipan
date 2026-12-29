import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_FILES = [
  'test_exports.js',
  'test_qimen.js',
  'test_daliuren_bieze_bazhuan.js',
  'test_daliuren_fuyin.js',
  'test_daliuren_pro_rows.js',
  'test_daliuren_reference_cases.js',
  'test_shensha_distribution.js',
  'test_liuyao.js',
  'test_bazi.js',
  'test_shensha_expanded.js',
  'test_ziwei.js'
];

let failedCount = 0;

for (const file of TEST_FILES) {
  const fullPath = path.join(__dirname, file);
  console.log(`\n=== Running ${file} ===`);
  const result = spawnSync(process.execPath, [fullPath], {
    stdio: 'inherit'
  });

  if (result.status !== 0) {
    failedCount += 1;
    console.error(`[FAIL] ${file} (exit code: ${result.status ?? 'signal'})`);
  }
}

console.log(`\n=== Summary: ${TEST_FILES.length - failedCount}/${TEST_FILES.length} passed ===`);

if (failedCount > 0) {
  process.exitCode = 1;
}
