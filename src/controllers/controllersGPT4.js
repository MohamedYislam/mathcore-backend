const { getGCSEMathsSpecification, extractCategoryFromGPTResponse, gptService } = require('../services/services');
const { referenceContext, solutionContext, userQueryCategoriseSpecificationGCSE } = require('../services/context');


async function postSolutionEdexcel(req, res, next) {
    try {
        const userMessage = req.body.message;
        
        // Step 1: Use GPT to categorize the user's question
        const topicContext = userQueryCategoriseSpecificationGCSE(userMessage, "Edexcel");
        const topicResponse = await gptService(topicContext, 0.2, "gpt-3.5-turbo");
        console.log(topicResponse.data.usage, "<<topicResponse.data.usage gpt3.5")
        // Extracting the topic from the response
        const contentStr = topicResponse.data.choices[0].message.content;

        console.log(contentStr, "<<contentStr")
        
        const extractedResponse = extractCategoryFromGPTResponse(contentStr)
        console.log(extractedResponse, "<<<extractedResponse")
        const section = extractedResponse.section
        console.log(section, "<<section")

        // For valid sections
        if (section !== 6) {
          // Step 2: Extract the relevant Edexcel specification
          const specification = getGCSEMathsSpecification(section, "Edexcel");
           console.log(specification, "<<<specification")
  
          // Step 3: solving Math query
          
          //Adding context around the question
          const solContext = solutionContext(userMessage, "Edexcel", "GCSE")

          console.log(solContext, "<<<")
          //Sending the question to the gpt4 api to be solved

          const solResponse = await gptService(solContext, 0.2, "gpt-4")
          console.log(solResponse, "<<solResponse")

          // Extracting the solution from the response
          console.log(solResponse.data.usage, "<<solResponse1.data.usage gpt-4")

          const solution = solResponse.data.choices[0].message.content;
          console.log(solution, "<<solution")
          
          // Step 4: Linking solution to edexcel specification
  
          //Adding Context
          const refContext = referenceContext(solution, specification, "Edexcel", "GCSE");
          console.log(refContext, "<<<refContext")
          // Sending the question to the gpt3.5 - 16k API for a response that links to the reference
          const refContextResponse = await gptService(refContext, 0.2, "gpt-3.5-turbo-16k")
          console.log(refContextResponse.data.usage, "<<refContextRespondeData.usage GPT3.5-16k")
          // Extracting the relevent parts from the response
          const reference = refContextResponse.data.choices[0].message.content;
          // Send the entire topicResponse data object
          res.json({ role: 'assistant', content: reference });
        } else {
        /*
        If the topic is "other" or the response is unexpected, we send it to gpt4 to solve and dont add specification reference to it
        */
        //Adding context around the question
        const solContext = solutionContext(userMessage, "Edexcel", "GCSE")
        console.log(solContext, "<<solContext 1")
        //Sending the question to the gpt4 api to be solved
        const solResponse = await gptService(solContext, 0.2, "gpt-4")
        console.log(solResponse.data.choices[0].message.content, "<<solResponse 1")
        console.log(solResponse.data.usage, "<<solResponse2.data.usage")

        // Extracting the solution from the response
        const solution = solResponse.data.choices[0].message.content;
        res.json({ role: 'assistant', content: solution });

        }


    } catch (err) {
        next(err);
    }
}


async function postSolutionCambridge(req, res, next) {
    try {
        const userMessage = req.body.message;
        
        // Step 1: Use GPT to categorize the user's question
        const topicContext = userQueryCategoriseSpecificationGCSE(userMessage, "Cambridge");
        const topicResponse = await gptService(topicContext, 0.2, "gpt-3.5-turbo");
        console.log(topicResponse.data.usage, "<<topicResponse.data.usage gpt3.5")
        
        // Extracting the section from the response
        const contentStr = topicResponse.data.choices[0].message.content;
        console.log(contentStr, "<<contentStr");
        
        const extractedResponse = extractCategoryFromGPTResponse(contentStr);
        console.log(extractedResponse, "<<<extractedResponse");
        const section = extractedResponse.section;
        console.log(section, "<<section");

        // For valid sections
        if (section !== 7) {
            // Step 2: Extract the relevant Cambridge specification
            const specification = getGCSEMathsSpecification(section, "Cambridge");
            console.log(specification, "<<<specification");
  
            // Step 3: Solving Math query
            const solContext = solutionContext(userMessage, "Cambridge", "GCSE");
            console.log(solContext, "<<<solContext");
            const solResponse = await gptService(solContext, 0.2, "gpt-4");
            console.log(solResponse.data.usage, "<<solResponse1.data.usage gpt-4");
            
            // Extracting the solution from the response
            const solution = solResponse.data.choices[0].message.content;
            console.log(solution, "<<solution");
            
            // Step 4: Linking solution to Cambridge specification
            const refContext = referenceContext(solution, specification, "Cambridge", "IGCSE");
            console.log(refContext, "<<<refContext");
            const refContextResponse = await gptService(refContext, 0.2, "gpt-3.5-turbo-16k");
            console.log(refContextResponse.data.usage, "<<refContextRespondeData.usage GPT3.5-16k");
            
            // Extracting the relevant parts from the response
            const reference = refContextResponse.data.choices[0].message.content;
            // Send the entire topicResponse data object
            res.json({ role: 'assistant', content: reference });
        } else {
            // If the topic is "other" or the response is unexpected, we send it to gpt4 to solve without adding a specification reference
            const solContext = solutionContext(userMessage, "Cambridge", "IGCSE");
            console.log(solContext, "<<solContext 1");
            const solResponse = await gptService(solContext, 0.2, "gpt-4");
            console.log(solResponse.data.choices[0].message.content, "<<solResponse 1");
            console.log(solResponse.data.usage, "<<solResponse2.data.usage");

            // Extracting the solution from the response
            const solution = solResponse.data.choices[0].message.content;
            res.json({ role: 'assistant', content: solution });
        }

    } catch (err) {
        next(err);
    }
}

module.exports = { postSolutionCambridge, postSolutionEdexcel };
