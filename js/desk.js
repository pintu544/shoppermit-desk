// js/desk.js — ShopPermit Desk core logic (synthetic demo dataset)

/**
 * Synthetic demo dataset: Maharashtra shop permits
 * Business types: kirana, cafe, salon, pharmacy, clothing
 */
const PERMITS = [
  {
    id: 'shops-act-registration',
    name: 'Shops and Establishments Registration',
    authority: 'Office of the Inspector, Shops and Establishments Act',
    appliesWhen: ['all'],
    documents: ['Shop Premises proof', 'PAN card', 'Aadhar card of owner', 'Partnership deed or incorporation certificate (if applicable)'],
    feeRangeINR: [300, 1500],
    daysRange: [7, 14],
    sequence: 1,
    note: 'Required for all shops employing staff or open to public'
  },
  {
    id: 'udyam-registration',
    name: 'Udyam (MSME) Registration',
    authority: 'Ministry of Micro, Small and Medium Enterprises',
    appliesWhen: ['all'],
    documents: ['Aadhar card of owner', 'PAN card', 'Business bank account details'],
    feeRangeINR: [0, 0],
    daysRange: [1, 3],
    sequence: 1,
    note: 'Free online registration for MSMEs; benefits include subsidy eligibility'
  },
  {
    id: 'gst-registration',
    name: 'GST Registration',
    authority: 'Goods and Services Tax Network',
    appliesWhen: ['turnover-threshold', 'pharmacy', 'clothing'],
    documents: ['PAN card', 'Aadhar card', 'Business address proof', 'Bank account details', 'Business constitution proof'],
    feeRangeINR: [0, 0],
    daysRange: [3, 7],
    sequence: 2,
    note: 'Mandatory if turnover exceeds ₹40 lakh (₹20 lakh for some states); always required for certain categories'
  },
  {
    id: 'fssai-basic',
    name: 'FSSAI Basic Registration',
    authority: 'Food Safety and Standards Authority of India',
    appliesWhen: ['food-handler', 'turnover-below-12L'],
    documents: ['Shop Premises proof', 'Identity and address proof of owner', 'List of food products'],
    feeRangeINR: [100, 100],
    daysRange: [7, 10],
    sequence: 2,
    note: 'For food businesses with turnover below ₹12 lakh'
  },
  {
    id: 'fssai-state',
    name: 'FSSAI State License',
    authority: 'Food Safety and Standards Authority of India',
    appliesWhen: ['food-handler', 'turnover-12L-to-20Cr'],
    documents: ['Shop Premises proof', 'Identity and address proof of owner', 'List of food products', 'Layout plan of premises', 'Source of water supply'],
    feeRangeINR: [2000, 5000],
    daysRange: [30, 60],
    sequence: 2,
    note: 'For food businesses with turnover ₹12 lakh to ₹20 crore'
  },
  {
    id: 'trade-license',
    name: 'Trade License (Municipal Corporation)',
    authority: 'Local Municipal Corporation',
    appliesWhen: ['all'],
    documents: ['Shop ownership or rent agreement', 'NOC from landlord', 'PAN card', 'ID proof', 'Passport-size photos'],
    feeRangeINR: [500, 3000],
    daysRange: [14, 30],
    sequence: 3,
    note: 'Required from local municipal body; fee varies by city and shop size'
  },
  {
    id: 'fire-noc',
    name: 'Fire NOC',
    authority: 'Maharashtra Fire Services',
    appliesWhen: ['area-above-threshold'],
    documents: ['Building plan', 'Occupancy certificate', 'Fire safety arrangements details'],
    feeRangeINR: [1000, 5000],
    daysRange: [15, 45],
    sequence: 3,
    note: 'Required if premises exceed prescribed area or multi-storey'
  },
  {
    id: 'health-trade-license',
    name: 'Health Trade License',
    authority: 'Local Health Department',
    appliesWhen: ['food-handler', 'salon'],
    documents: ['Premises proof', 'Water test report', 'List of equipment', 'Waste disposal plan'],
    feeRangeINR: [300, 2000],
    daysRange: [10, 20],
    sequence: 2,
    note: 'Required for food handling or personal care services'
  },
  {
    id: 'drug-license',
    name: 'Drug License (Retail)',
    authority: 'State Drug Control Department',
    appliesWhen: ['pharmacy'],
    documents: ['Pharmacy premises proof', 'Qualified pharmacist certificate', 'Stock list', 'Identity proof of owner', 'Rent agreement or ownership deed'],
    feeRangeINR: [2500, 5000],
    daysRange: [30, 60],
    sequence: 1,
    note: 'Mandatory for selling medicines; requires registered pharmacist on premises'
  },
  {
    id: 'professional-tax',
    name: 'Professional Tax Registration',
    authority: 'Maharashtra Sales Tax Department',
    appliesWhen: ['employees-threshold'],
    documents: ['PAN card', 'Shops Act certificate', 'List of employees', 'Bank details'],
    feeRangeINR: [2500, 2500],
    daysRange: [7, 14],
    sequence: 4,
    note: 'Required if employing staff; annual professional tax on employees and employer'
  }
];

/**
 * App class with static page state and pure logic
 */
export class App {
  static page = {
    state: null,
    versionCounter: 0
  };

  /**
   * Get current state
   */
  static getState() {
    return {
      state: App.page.state,
      savedPlan: App.page.state,
      version: App.page.versionCounter,
      businessTypes: ['kirana','cafe','salon','pharmacy','clothing'],
      catalog: PERMITS,
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }

  /**
   * Get all catalog permit IDs
   */
  static catalogIds() {
    return {
      ids: PERMITS.map(p => p.id),
      count: PERMITS.length,
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }

  /**
   * Search permits based on business criteria
   * @param {Object} criteria - { businessType, employees, servesFood }
   */
  static searchPermits(criteria) {
    const { businessType, employees = 0, servesFood = false } = criteria || {};

    const results = PERMITS.filter(permit => {
      // Check appliesWhen tags
      if (permit.appliesWhen.includes('all')) return true;

      // Business type specific
      if (businessType && permit.appliesWhen.includes(businessType)) return true;

      // Food handling
      if (servesFood && permit.appliesWhen.includes('food-handler')) return true;

      // Employee threshold (professional tax typically > 0 employees)
      if (employees > 0 && permit.appliesWhen.includes('employees-threshold')) return true;

      // Turnover thresholds - simplified heuristics for demo
      // GST: turnover-threshold (assume larger businesses need GST)
      if (permit.appliesWhen.includes('turnover-threshold') && (businessType === 'pharmacy' || businessType === 'clothing')) return true;

      // FSSAI tiers
      if (servesFood) {
        if (permit.appliesWhen.includes('turnover-below-12L')) return true;
        if (permit.appliesWhen.includes('turnover-12L-to-20Cr') && (businessType === 'cafe' || businessType === 'kirana')) return true;
      }

      // Area thresholds (fire NOC) - simplified: assume cafe/salon might need
      if ((businessType === 'cafe' || businessType === 'salon') && permit.appliesWhen.includes('area-above-threshold')) return true;

      return false;
    });

    return {
      results: results.map(p => ({ ...p })),
      count: results.length,
      criteria,
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }

  /**
   * Build ordered checklist with deduped documents
   * @param {Object} criteria - { businessType, employees, servesFood }
   */
  static buildChecklist(criteria) {
    const searchResult = App.searchPermits(criteria);
    const permits = searchResult.results;

    // Sort by sequence, then by name for stable order
    const ordered = permits.sort((a, b) => {
      if (a.sequence !== b.sequence) return a.sequence - b.sequence;
      return a.name.localeCompare(b.name);
    });

    // Dedupe documents across all permits
    const allDocs = new Set();
    ordered.forEach(permit => {
      permit.documents.forEach(doc => allDocs.add(doc));
    });

    return {
      permits: ordered,
      documents: Array.from(allDocs).sort(),
      count: ordered.length,
      documentsCount: allDocs.size,
      criteria,
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }

  /**
   * Estimate total fees and critical-path days
   * @param {Object} criteria - { businessType, employees, servesFood }
   */
  static estimatePlan(criteria) {
    const checklist = App.buildChecklist(criteria);
    const permits = checklist.permits;

    if (permits.length === 0) {
      return {
        totalFeeMin: 0,
        totalFeeMax: 0,
        criticalPathDays: 0,
        permits: [],
        criteria,
        synthetic: true,
        disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
      };
    }

    // Sum all fees
    const totalFeeMin = permits.reduce((sum, p) => sum + p.feeRangeINR[0], 0);
    const totalFeeMax = permits.reduce((sum, p) => sum + p.feeRangeINR[1], 0);

    // Critical path: sum max days per sequence group (simple parallel assumption within group)
    const sequenceGroups = {};
    permits.forEach(p => {
      if (!sequenceGroups[p.sequence]) {
        sequenceGroups[p.sequence] = [];
      }
      sequenceGroups[p.sequence].push(p.daysRange[1]);
    });

    const criticalPathDays = Object.values(sequenceGroups).reduce((total, group) => {
      return total + Math.max(...group);
    }, 0);

    return {
      totalFeeMin,
      totalFeeMax,
      criticalPathDays,
      permits: permits.map(p => ({
        id: p.id,
        name: p.name,
        feeRange: p.feeRangeINR,
        daysRange: p.daysRange,
        sequence: p.sequence
      })),
      criteria,
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }

  /**
   * Save plan to page state (write, reversible, page-local)
   * @param {Object} criteria - { businessType, employees, servesFood, city }
   */
  static savePlan(criteria) {
    // Validate input
    if (!criteria || typeof criteria !== 'object') {
      return {
        ok: false,
        reason: 'Criteria must be an object',
        field: 'criteria'
      };
    }

    const { businessType, employees, servesFood, city } = criteria;

    // Validate businessType
    const validTypes = ['kirana', 'cafe', 'salon', 'pharmacy', 'clothing'];
    if (!businessType || !validTypes.includes(businessType)) {
      return {
        ok: false,
        reason: `Business type must be one of: ${validTypes.join(', ')}`,
        field: 'businessType'
      };
    }

    // Validate employees (must be non-negative number)
    if (typeof employees !== 'number' || employees < 0 || !Number.isInteger(employees)) {
      return {
        ok: false,
        reason: 'Employees must be a non-negative integer',
        field: 'employees'
      };
    }

    // Validate servesFood (must be boolean)
    if (typeof servesFood !== 'boolean') {
      return {
        ok: false,
        reason: 'servesFood must be a boolean',
        field: 'servesFood'
      };
    }

    // City is optional but if provided must be non-empty string
    if (city !== undefined && (typeof city !== 'string' || city.trim() === '')) {
      return {
        ok: false,
        reason: 'City must be a non-empty string if provided',
        field: 'city'
      };
    }

    // Build and save the plan
    const checklist = App.buildChecklist(criteria);
    const estimate = App.estimatePlan(criteria);

    const plan = {
      criteria: { ...criteria },
      checklist,
      estimate,
      savedAt: new Date().toISOString()
    };

    App.page.state = plan;
    App.page.versionCounter += 1;

    return {
      ok: true,
      version: App.page.versionCounter,
      receipt: {
        permitsCount: checklist.count,
        documentsCount: checklist.documentsCount,
        totalFeeRange: [estimate.totalFeeMin, estimate.totalFeeMax],
        criticalPathDays: estimate.criticalPathDays,
        savedAt: plan.savedAt
      },
      synthetic: true,
      disclaimer: 'This is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. No actual filing or payment is performed.'
    };
  }
}
