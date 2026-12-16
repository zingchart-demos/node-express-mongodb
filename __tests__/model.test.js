const Document = require('../models/document');

describe('Document model', () => {
	it('accepts a valid record', async () => {
		const doc = new Document({date: 'Sun Jan 04 2015 10:52:30 GMT+0000 (UTC)', series0: 1, series1: 2, series2: 3, series3: 4});
		await expect(doc.validate()).resolves.toBeUndefined();
		expect(doc.date).toBeInstanceOf(Date);
	});

	it('rejects non-numeric series values', async () => {
		const doc = new Document({series0: 'abc'});
		await expect(doc.validate()).rejects.toMatchObject({errors: {series0: expect.anything()}});
	});

	it('rejects invalid dates', async () => {
		const doc = new Document({date: 'not a date'});
		await expect(doc.validate()).rejects.toMatchObject({errors: {date: expect.anything()}});
	});
});
