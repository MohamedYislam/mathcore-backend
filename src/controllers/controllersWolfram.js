const { gptService, isValidWolframObject, showStepsWolfram, extractAndFormatWolframData } = require('../services/services');
const { userQueryAnalysisContext, createGPTExplanationContext, noWolframAlphaObjectGenerated } = require('../services/context');

async function postChat(req, res, next) {
    try {
        // obtaining user message
        const userMessage = req.body.message;

        // Generate context using the userQueryAnalysisContext function
        const context = userQueryAnalysisContext(userMessage);

        const response = await gptService(context, 0.2);
        const responseContent = response.data.choices[0].message.content;
        const wolframObject = isValidWolframObject(responseContent);

        if (wolframObject) {
            // Call Wolfram Alpha API

            const wolframResponse = await showStepsWolfram(wolframObject.message);

            
            if (!wolframResponse?.data?.queryresult?.success) {
                throw new Error("Wolfram API failed to process the request.");
            }

            // Extract and format Wolfram data into text
            const formattedWolframResponse = extractAndFormatWolframData(wolframResponse);

            // Create a context that includes the formatted Wolfram response
            const explanationContext = createGPTExplanationContext(userMessage, formattedWolframResponse);
            
            // Send the context to GPT-3 and get the response
            const finalResponse = await gptService(explanationContext, 0.2);

            // Send the GPT response back to the client
            const content = finalResponse.data.choices[0].message.content;
            res.json({ role: 'assistant', content: content });

        } else {
            // B: If no Wolfram Alpha object is generated, create a new context for a general response
            const generalResponseContext = noWolframAlphaObjectGenerated(userMessage);

            // Send the new context to GPT-3 and get the response
            const generalResponse = await gptService(generalResponseContext, 0.5);

            // Send the GPT response content back to the client
            const content = generalResponse.data.choices[0].message.content;
            res.json({ role: 'assistant', content: content });
        }
    } catch (err) {
        next(err);
    }
}

module.exports = { postChat };
