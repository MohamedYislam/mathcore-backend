require('dotenv').config()
const express = require('express');
const cors = require('cors');
const chatRoute = require('./routes/chatRoute');
const handleErrors = require('./errors/handleErrors');
const app = express();

app.use(cors()); // Enable CORS
app.use(express.json()); // Enable parsing of JSON objects in requests

app.use('/api', chatRoute); // Use the chat route for all requests starting with /api

app.use(handleErrors); // Use the error handling middleware


module.exports = app;
