const axios = require('axios');
require('dotenv').config();
const path = require('path');
const fs = require('fs');


async function gptService(context, temperature, modelName) {
  const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: modelName,
      messages: [
          {
              role: "user",
              content: context
          }
      ],
      temperature: temperature,
  }, {
      headers: {
          'Authorization': 'Bearer ' + process.env.OPENAI_KEY,
      }
  }).catch(err => {
      throw err;  // Throw the error instead of calling next
  });

  return response;
}



/**
The isValidWolframObject function checks for and retrieves a valid Wolfram object from the GPT-3 response. 
GPT-3's output can vary, sometimes including escape characters or additional text, so this function takes those factors into account.
It has two main purposes:
1. Check if a valid Wolfram object is generated.
2. Retrieve the Wolfram object if valid.
 */

function isValidWolframObject(responseContent) {
    // Find the first '{' and last '}' to extract the JSON part, taking into account variations in GPT-3 responses
    const startIndex = responseContent.indexOf('{');
    const endIndex = responseContent.lastIndexOf('}') + 1;
  
    // Check if the JSON part exists; if not, the boundaries will be -1 and 0
    if (startIndex !== -1 && endIndex !== 0) {
      // Extract the JSON substring from the response content
      const jsonObjectString = responseContent.substring(startIndex, endIndex);
  
      // Parse the extracted JSON string into an object
      const wolframObject = JSON.parse(jsonObjectString);
  
      // Validate the structure by checking for the  'message' property
      if (wolframObject.message) {
        // If valid, return the validation status and the extracted Wolfram object
        return wolframObject;
      }
    }
  
    // If any condition fails (no JSON found or structure is incorrect), return false
    return false;
}

function extractCategoryFromGPTResponse(responseContent) {
  // Find the first '{' and last '}' to extract the JSON part, taking into account variations in GPT-4 responses
  const startIndex = responseContent.indexOf('{');
  const endIndex = responseContent.lastIndexOf('}') + 1;

  // Check if the JSON part exists; if not, the boundaries will be -1 and 0
  if (startIndex !== -1 && endIndex !== 0) {
      // Extract the JSON substring from the response content
      const jsonObjectString = responseContent.substring(startIndex, endIndex);

      // Parse the extracted JSON string into an object
      const categoryObject = JSON.parse(jsonObjectString);

      // Validate the structure by checking for the 'section' property
      if (categoryObject.section) {
          // If valid, return the extracted category object
          return categoryObject;
      }
  }

  // If any condition fails (no JSON found or structure is incorrect), return false
  return false;
}



/**
 * This function sends a query to Wolfram Alpha's API with the user's input, receives the response,
 * and then formats it using the extractAndFormatWolframData function.
 * It's part of the pipeline that includes user input, Wolfram Alpha query, extraction, formatting,
 * and GPT-3 explanation.
 * 
 * @param {string} userMessage - The user's query
 * @param {function} next - Express middleware function for error handling
 * @returns {string|null} - Formatted text representation of the Wolfram Alpha response or null if an error occurs
 */

async function showStepsWolfram(userMessage) {
  const encodedInput = encodeURIComponent(userMessage);
  const wolframAppId = process.env.WOLFRAM_APP_ID;
  const wolframUrl = `http://api.wolframalpha.com/v2/query?appid=${wolframAppId}&input=${encodedInput}&podstate=Step-by-step%20solution&podstate=Show%20all%20steps&output=json`;

  const response = await axios.get(wolframUrl).catch(err => {
      throw err;
  });
  
  return response;
}


/**
 * This function extracts and formats Wolfram Alpha response data into a human-readable text format.
 * It's part of a pipeline that takes a user question, queries Wolfram Alpha for a solution,
 * and then formats the response to be sent to GPT-3 for further explanation.
 * 
 * The function first extracts the relevant data from the response and then formats it into text.
 * The structure of the text includes the query, pod titles, and subpod content, presented in a clear way.
 * 
 * @param {Object} response - The Wolfram Alpha response object
 * @returns {string} - Formatted text representation of the Wolfram Alpha response
 */
function extractAndFormatWolframData(response) {
    // Extract the input query string
    const inputString = response.data.queryresult.inputstring;
  
    // Extract all the pods (sections of the response)
    const pods = response.data.queryresult.pods;
  
    // Initialize the result text with the query
    let resultText = `Query:\n${inputString}\n\n`;
  
    // Iterate through the pods to extract and format the information
    pods.forEach(pod => {
      resultText += `${pod.title}:\n`; // Add the pod title
  
      // Iterate through the subpods (details within each pod)
      pod.subpods.forEach(subpod => {
        if (subpod.plaintext) { // Check if plaintext exists
          const title = subpod.title || "No title";
          if (title !== "No title") { // Add the title if it's not "No title"
            resultText += `${title}: `;
          }
          resultText += `${subpod.plaintext}\n`; // Add the plaintext content of the subpod
        }
      });
  
      resultText += "\n"; // Add a newline between pods
    });
  
    return resultText; // Return the formatted text
}

function getGCSEMathsSpecification(section, board) {
  try {
      // Construct the file name using the section number
      const filename = `${section}.txt`;
      console.log(`Current working directory: ${process.cwd()}`);

      // Construct the full path to the file
      const filePath = path.join('src','services','Specification', board, filename);

      // Print the file path for debugging
      console.log(`Trying to read from: ${filePath}`);
      // Read the content of the file
      const content = fs.readFileSync(filePath, 'utf8');
      console.log("Here 2")
      return content;
  } catch (error) {
      console.error(`Error reading specification for section: ${section}`, error);
      return `Error retrieving specification for section: ${section}`;
  }
}



// const topic1 = "Algebra"; // You can change this to any other topic you want to test.
// const content = edexcelGCSEMathsSpecification(topic1);
// console.log(content);

  
module.exports = { extractCategoryFromGPTResponse, getGCSEMathsSpecification, gptService, isValidWolframObject, showStepsWolfram, extractAndFormatWolframData };
