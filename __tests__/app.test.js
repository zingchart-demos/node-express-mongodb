jest.mock('../models/document');

const request = require('supertest');
const fs = require('fs');
const path = require('path');
const Document = require('../models/document');
const {app, seedDatabase} = require('../app');

const testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../test_data.json')));

afterEach(() => jest.resetAllMocks());

describe('GET /', () => {
	it('serves index.html', async () => {
		const res = await request(app).get('/');
		expect(res.status).toBe(200);
		expect(res.headers['content-type']).toMatch(/html/);
		expect(res.text).toContain('localhost:3000/test');
	});
});

describe('GET /test', () => {
	it('returns all records as JSON', async () => {
		Document.find.mockResolvedValue(testData);
		const res = await request(app).get('/test');
		expect(res.status).toBe(200);
		expect(res.headers['content-type']).toMatch(/json/);
		expect(res.body).toHaveLength(testData.length);
		expect(res.body[0]).toMatchObject({_id: testData[0]._id, series0: testData[0].series0});
	});

	it('returns an empty array when there are no records', async () => {
		Document.find.mockResolvedValue([]);
		const res = await request(app).get('/test');
		expect(res.status).toBe(200);
		expect(res.body).toEqual([]);
	});

	it('returns 500 when the database query fails', async () => {
		Document.find.mockRejectedValue(new Error('db down'));
		const res = await request(app).get('/test');
		expect(res.status).toBe(500);
		expect(res.body.error).toBe('db down');
	});
});

describe('seedDatabase', () => {
	let save;
	beforeEach(() => {
		save = jest.fn().mockResolvedValue();
		Document.mockImplementation(() => ({save}));
	});

	it('saves every record when the database is empty', async () => {
		Document.findOne = jest.fn().mockResolvedValue(null);
		await seedDatabase();
		expect(Document.findOne).toHaveBeenCalledTimes(testData.length);
		expect(save).toHaveBeenCalledTimes(testData.length);
	});

	it('does not re-add records that already exist', async () => {
		Document.findOne = jest.fn().mockResolvedValue({_id: 'exists'});
		await seedDatabase();
		expect(save).not.toHaveBeenCalled();
	});

	it('only adds the missing records', async () => {
		Document.findOne = jest.fn(async ({_id}) => (_id === testData[0]._id ? {_id} : null));
		await seedDatabase();
		expect(save).toHaveBeenCalledTimes(testData.length - 1);
	});
});

describe('test_data.json', () => {
	it('has unique ids and numeric series for every record', () => {
		const ids = new Set(testData.map(d => d._id));
		expect(ids.size).toBe(testData.length);
		testData.forEach(d => {
			['series0', 'series1', 'series2', 'series3'].forEach(k => expect(typeof d[k]).toBe('number'));
			expect(Number.isNaN(Date.parse(d.date))).toBe(false);
		});
	});
});
