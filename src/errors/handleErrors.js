// In handleErrors.js
const handleErrors = (err, req, res, next) => {
    console.error(err.stack, "<-err.stack"); // This logs the error stack trace for the developer

    // The err object will have a response property if it comes from an axios request (to the OpenAI API in this case).
    // err.response.status will contain the HTTP status code of the response.
    // If this property exists, we know the error came from the OpenAI API.
    if (err.response && err.response.status) {
        switch (err.response.status) {
            // For a 401 error from the OpenAI API, send a generic error message to the user
            case 401:
                res.status(401).send("Our services are currently unavailable. Please try again later.");
                break;
            // For a 429 error from the OpenAI API, send a generic error message to the user
            case 429:
                res.status(429).send("Our services are currently unavailable. Please try again later.");
                break;
            // For all other errors from the OpenAI API, send a generic 500 error message
            default:
                res.status(500).send("Something broke!");
        }

    // This section is mostly for the developer, server side error handling.
    // If the error has a status property, it's an error we threw ourselves in our server code
    // We can use the status property to determine the HTTP status code to send
    } else if (err.status) {
        switch (err.status) {
            // For a 400 error, send a specific error message to the user
            case 400:
                res.status(400).send("Bad Request: Please check your request.");
                break;
            // For a 404 error, send a specific error message to the user
            case 404:
                res.status(404).send("Not Found: The resource you're trying to access does not exist.");
                break;
            // For all other errors we threw ourselves, send a generic 500 error message
            default:
                res.status(500).send("Something broke!");
        }
    // If the error doesn't fall into either of the above categories, it's an unexpected error, so send a generic 500 error message
    } else {
        res.status(500).send('Something broke!');
    }
};

module.exports = handleErrors;
