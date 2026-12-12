import test from 'node:test';
import assert from 'node:assert/strict';
import { selectedDates, todayIST, validCustomRange } from '../src/utils/date-range.js';
test('Today rolls at midnight IST and custom history stays fixed', () => {
  const before=Date.parse('2026-12-10T18:29:59.999Z'),after=before+1;
  assert.equal(todayIST(before),'2026-12-10');assert.equal(todayIST(after),'2026-12-11');
  assert.deepEqual(selectedDates({preset:'today'},after),{from:'2026-12-11',to:'2026-12-11'});
  assert.deepEqual(selectedDates({preset:'yesterday'},after),{from:'2026-12-10',to:'2026-12-10'});
  assert.deepEqual(selectedDates({preset:'last7'},after),{from:'2026-12-05',to:'2026-12-11'});
  assert.deepEqual(selectedDates({preset:'last30'},after),{from:'2026-11-12',to:'2026-12-11'});
  assert.deepEqual(selectedDates({preset:'custom',from:'2026-11-01',to:'2026-11-30'},after),{from:'2026-11-01',to:'2026-11-30'});
  assert.equal(validCustomRange('2026-12-01','2026-12-11',after),true);
  assert.equal(validCustomRange('2026-12-01','2026-12-12',after),false);
});
