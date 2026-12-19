// tests/desk.test.mjs — Tests for ShopPermit Desk core logic
import { test } from 'node:test';
import assert from 'node:assert';
import { App } from '../js/desk.js';

test('catalogIds returns all permit IDs with synthetic flag', () => {
  const result = App.catalogIds();
  assert.ok(result.ids);
  assert.strictEqual(result.ids.length, 10);
  assert.ok(result.ids.includes('shops-act-registration'));
  assert.ok(result.ids.includes('udyam-registration'));
  assert.ok(result.ids.includes('drug-license'));
  assert.strictEqual(result.count, 10);
  assert.strictEqual(result.synthetic, true);
  assert.ok(result.disclaimer);
});

test('searchPermits filters by businessType', () => {
  const result = App.searchPermits({ businessType: 'pharmacy', employees: 2, servesFood: false });
  assert.ok(result.results);
  assert.ok(result.results.length > 0);
  
  // Pharmacy should get drug license
  const drugLicense = result.results.find(p => p.id === 'drug-license');
  assert.ok(drugLicense, 'Pharmacy should require drug license');
  
  // Should also get universal permits
  const shopsAct = result.results.find(p => p.id === 'shops-act-registration');
  assert.ok(shopsAct, 'Should include Shops Act registration');
  
  assert.strictEqual(result.synthetic, true);
  assert.ok(result.criteria);
});

test('searchPermits filters by servesFood', () => {
  const result = App.searchPermits({ businessType: 'cafe', employees: 3, servesFood: true });
  assert.ok(result.results);
  
  // Should include FSSAI
  const fssai = result.results.find(p => p.id === 'fssai-basic' || p.id === 'fssai-state');
  assert.ok(fssai, 'Food business should require FSSAI');
  
  // Should include health trade license
  const health = result.results.find(p => p.id === 'health-trade-license');
  assert.ok(health, 'Food handler should require health trade license');
  
  assert.strictEqual(result.synthetic, true);
});

test('buildChecklist returns ordered permits and deduped documents', () => {
  const result = App.buildChecklist({ businessType: 'kirana', employees: 1, servesFood: false });
  
  assert.ok(result.permits);
  assert.ok(result.documents);
  assert.strictEqual(result.count, result.permits.length);
  assert.strictEqual(result.documentsCount, result.documents.length);
  
  // Check ordering by sequence
  for (let i = 1; i < result.permits.length; i++) {
    assert.ok(result.permits[i].sequence >= result.permits[i - 1].sequence, 
      'Permits should be ordered by sequence');
  }
  
  // Check documents are deduped
  const docSet = new Set(result.documents);
  assert.strictEqual(docSet.size, result.documents.length, 'Documents should be deduplicated');
  
  // Check common documents appear
  assert.ok(result.documents.includes('PAN card'), 'Should include PAN card');
  
  assert.strictEqual(result.synthetic, true);
});

test('estimatePlan calculates total fees and critical path', () => {
  const result = App.estimatePlan({ businessType: 'salon', employees: 2, servesFood: false });
  
  assert.ok(typeof result.totalFeeMin === 'number');
  assert.ok(typeof result.totalFeeMax === 'number');
  assert.ok(typeof result.criticalPathDays === 'number');
  
  assert.ok(result.totalFeeMax >= result.totalFeeMin, 'Max fee should be >= min fee');
  assert.ok(result.criticalPathDays > 0, 'Critical path should be positive');
  
  assert.ok(result.permits);
  assert.strictEqual(result.permits.length > 0, true);
  
  // Check permit structure
  result.permits.forEach(p => {
    assert.ok(p.id);
    assert.ok(p.name);
    assert.ok(Array.isArray(p.feeRange));
    assert.ok(Array.isArray(p.daysRange));
    assert.ok(typeof p.sequence === 'number');
  });
  
  assert.strictEqual(result.synthetic, true);
});

test('estimatePlan handles empty results', () => {
  // Business type that might have minimal permits
  const result = App.estimatePlan({ businessType: 'clothing', employees: 0, servesFood: false });
  
  assert.ok(typeof result.totalFeeMin === 'number');
  assert.ok(typeof result.totalFeeMax === 'number');
  assert.ok(typeof result.criticalPathDays === 'number');
  assert.strictEqual(result.synthetic, true);
});

test('savePlan stores plan and increments version', () => {
  // Reset state
  App.page.state = null;
  App.page.versionCounter = 0;
  
  const criteria = {
    businessType: 'cafe',
    employees: 5,
    servesFood: true,
    city: 'Mumbai'
  };
  
  const result = App.savePlan(criteria);
  
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.version, 1);
  assert.ok(result.receipt);
  assert.ok(result.receipt.permitsCount > 0);
  assert.ok(result.receipt.documentsCount > 0);
  assert.ok(Array.isArray(result.receipt.totalFeeRange));
  assert.ok(typeof result.receipt.criticalPathDays === 'number');
  assert.ok(result.receipt.savedAt);
  assert.strictEqual(result.synthetic, true);
  
  // Check state was updated
  const state = App.getState();
  assert.strictEqual(state.version, 1);
  assert.ok(state.state);
  assert.strictEqual(state.state.criteria.businessType, 'cafe');
});

test('savePlan increments version on multiple saves', () => {
  App.page.state = null;
  App.page.versionCounter = 0;
  
  const criteria1 = { businessType: 'kirana', employees: 1, servesFood: false };
  const result1 = App.savePlan(criteria1);
  assert.strictEqual(result1.version, 1);
  
  const criteria2 = { businessType: 'pharmacy', employees: 2, servesFood: false };
  const result2 = App.savePlan(criteria2);
  assert.strictEqual(result2.version, 2);
  
  const state = App.getState();
  assert.strictEqual(state.version, 2);
});

test('savePlan rejects invalid businessType', () => {
  const result = App.savePlan({ businessType: 'invalid', employees: 1, servesFood: false });
  
  assert.strictEqual(result.ok, false);
  assert.ok(result.reason);
  assert.strictEqual(result.field, 'businessType');
});

test('savePlan rejects missing businessType', () => {
  const result = App.savePlan({ employees: 1, servesFood: false });
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'businessType');
});

test('savePlan rejects negative employees', () => {
  const result = App.savePlan({ businessType: 'kirana', employees: -1, servesFood: false });
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'employees');
});

test('savePlan rejects non-integer employees', () => {
  const result = App.savePlan({ businessType: 'kirana', employees: 2.5, servesFood: false });
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'employees');
});

test('savePlan rejects invalid servesFood', () => {
  const result = App.savePlan({ businessType: 'cafe', employees: 1, servesFood: 'yes' });
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'servesFood');
});

test('savePlan rejects empty city string', () => {
  const result = App.savePlan({ businessType: 'kirana', employees: 1, servesFood: false, city: '   ' });
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'city');
});

test('savePlan rejects null criteria', () => {
  const result = App.savePlan(null);
  
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.field, 'criteria');
});

test('savePlan does not change state on invalid input', () => {
  App.page.state = null;
  App.page.versionCounter = 0;
  
  // Valid save first
  const validResult = App.savePlan({ businessType: 'kirana', employees: 1, servesFood: false });
  assert.strictEqual(validResult.ok, true);
  const versionAfterValid = App.page.versionCounter;
  const stateAfterValid = App.page.state;
  
  // Invalid save should not change state
  const invalidResult = App.savePlan({ businessType: 'invalid', employees: 1, servesFood: false });
  assert.strictEqual(invalidResult.ok, false);
  
  assert.strictEqual(App.page.versionCounter, versionAfterValid, 'Version should not increment on invalid input');
  assert.strictEqual(App.page.state, stateAfterValid, 'State should not change on invalid input');
});

test('all results include synthetic flag and disclaimer', () => {
  const catalogResult = App.catalogIds();
  assert.strictEqual(catalogResult.synthetic, true);
  assert.ok(catalogResult.disclaimer.includes('synthetic'));
  
  const searchResult = App.searchPermits({ businessType: 'kirana', employees: 1, servesFood: false });
  assert.strictEqual(searchResult.synthetic, true);
  assert.ok(searchResult.disclaimer.includes('synthetic'));
  
  const checklistResult = App.buildChecklist({ businessType: 'kirana', employees: 1, servesFood: false });
  assert.strictEqual(checklistResult.synthetic, true);
  assert.ok(checklistResult.disclaimer.includes('synthetic'));
  
  const estimateResult = App.estimatePlan({ businessType: 'kirana', employees: 1, servesFood: false });
  assert.strictEqual(estimateResult.synthetic, true);
  assert.ok(estimateResult.disclaimer.includes('synthetic'));
  
  const saveResult = App.savePlan({ businessType: 'kirana', employees: 1, servesFood: false });
  if (saveResult.ok) {
    assert.strictEqual(saveResult.synthetic, true);
    assert.ok(saveResult.disclaimer.includes('synthetic'));
  }
});
