const express = require('express');
const fs = require('fs');
const path = require('path');
const Document = require('./models/document');

const app = express();

// Configure our app to serve static files from the current directory
app.use(express.static(__dirname));

// Display `index.html` when `localhost:3000` is requested
app.get('/', (req, res) => {
	res.sendFile('index.html', {root: __dirname});
});

// Send all records when there's a GET request to `localhost:3000/test`
app.get('/test', async (req, res) => {
	try {
		const records = await Document.find();
		res.send(records);
	} catch (err) {
		res.status(500).send({error: err.message});
	}
});

// Add the sample dataset to the database, skipping records that already exist
async function seedDatabase(file = path.join(__dirname, 'test_data.json')) {
	const aDocs = JSON.parse(fs.readFileSync(file));
	for (let n = 0; n < aDocs.length; n++) {
		const doc = await Document.findOne({_id: aDocs[n]._id});
		if (!doc) {
			await new Document(aDocs[n]).save();
		}
	}
}

module.exports = {app, seedDatabase};
