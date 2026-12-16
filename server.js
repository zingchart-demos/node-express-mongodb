const mongoose = require('mongoose');
const {app, seedDatabase} = require('./app');

// Connect to the `test` Mongo database using Mongoose
mongoose.connect('mongodb://localhost/test');
let db = mongoose.connection;
db.on('error', console.error.bind(console, 'Connection error:'));
db.once('open', seedDatabase);

// Start the server
let server = app.listen(3000, () => {
	let port = server.address().port;
	console.log('Example app listening at http://localhost:%s', port);
});
