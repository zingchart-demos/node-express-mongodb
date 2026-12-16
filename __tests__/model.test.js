const Document = require('../models/document');

describe('Document model', () => {
	it('accepts a valid record', () => {
		const doc = new Document({date: 'Sun Jan 04 2015 10:52:30 GMT+0000 (UTC)', series0: 1, series1: 2, series2: 3, series3: 4});
		expect(doc.validateSync()).toBeUndefined();
		expect(doc.date).toBeInstanceOf(Date);
	});

	it('rejects non-numeric series values', () => {
		const doc = new Document({series0: 'abc'});
		expect(doc.validateSync().errors.series0).toBeDefined();
	});

	it('rejects invalid dates', () => {
		const doc = new Document({date: 'not a date'});
		expect(doc.validateSync().errors.date).toBeDefined();
	});
});
