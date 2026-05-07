const express = require('express');
const router = express.Router();
const { postChat} = require('../controllers/controllersWolfram');
const { postSolutionCambridge, postSolutionEdexcel} = require('../controllers/controllersGPT4');

router.post('/chat', postChat); // Handle POST requests to /chat with the postChat controller
router.post('/solution/edexcel', postSolutionEdexcel); // Handle POST requests to /chat with the postSolutionEdexcel controller
router.post('/solution/cambridge', postSolutionCambridge); // Handle POST requests to /chat with the postSolutionEdexcel controller




module.exports = router;
