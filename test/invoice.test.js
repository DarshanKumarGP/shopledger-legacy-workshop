var test = require('node:test');
var assert = require('node:assert/strict');

var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

test('invoice GST and total match the order pricing calculation for HSN-based GST', function () {
  var order = {
    id: 44,
    items: [{ id: 1, name: 'Rice', sku: 'RICE', hsn: '1006', price: 100, qty: 1 }],
    coupon: '',
    total: 105,
    tax: 5
  };

  var ledgerFigures = pricing.computeTotals(order.items, order.coupon);
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.equal(invoiceFigures.tax, ledgerFigures.tax);
  assert.equal(invoiceFigures.cgst + invoiceFigures.sgst, ledgerFigures.tax);
  assert.equal(invoiceFigures.rows[0].gstPercent, 5);
  assert.equal(invoiceFigures.total, order.total);
});

test('invoice coupon discount and total match order pricing', function () {
  var order = {
    id: 45,
    items: [{ id: 2, name: 'Tea', sku: 'TEA', hsn: '0902', price: 3000, qty: 1 }],
    coupon: 'WHOLESALE15',
    total: 3068,
    tax: 468,
    discount: 400
  };

  var ledgerFigures = pricing.computeTotals(order.items, order.coupon);
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.equal(invoiceFigures.discount, ledgerFigures.discount);
  assert.equal(invoiceFigures.tax, ledgerFigures.tax);
  assert.equal(invoiceFigures.total, order.total);
});

test('invoice omits the reconciliation warning when the computed invoice matches the ledger', function () {
  var html = invoice.render({
    id: 43,
    date: '2026-11-29',
    items: [{ name: 'Rice', hsn: '1006', price: 100, qty: 1 }],
    coupon: '',
    total: 105
  });

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹105\.00/);
});
