const math = require('mathjs');
const { gptService } = require('./services');

function solveStandardForm() {
    // Calculate the expression
    let result = math.divide(math.pow(3, 2), math.multiply(math.pow(2, 122), math.pow(5, 120)));

    // Convert the result to standard form
    let standardForm = math.format(result, { notation: 'exponential' });

    return standardForm;
}

let context = `
You are an AI tutor for edexcel GCSE maths student

The student asked the following question:

"Prove that the difference between the squares of two consecutive even numbers is always a multiple of 4."

Your task is to answer the following questions:

1. How confident are you in your mathematical abilities to solve this yourself without requiring mathematical computation? Give a percentage from 0 to 100%
2. Attempt to answer the question
3. how would you generate a math.js function to solve it `

async function testGptService() {
    let response = await gptService(context, 0.2, "gpt-4");
    console.log(response.data.choices[0].message);
    // console.log(JSON.parse(response.data.choices[0].message));
    console.log(JSON.stringify(response.data.choices[0].message, null, 2));

}


testGptService();
function edexcelGCSEMathsSpecification(topic) {
    try {
        // Convert topic to filename format (e.g., 'Number' -> 'Number.txt')
        const formattedTopic = topic.toLowerCase().replace(/\s+/g, '_');
        const filename = `${formattedTopic}.txt`;
  
        // Construct the full path to the file
        const filePath = path.join('specification', 'edexcel', filename);
  
        // Print the file path for debugging
        console.log(`Trying to read from: ${filePath}`);
        // Read the content of the file
        const content = fs.readFileSync(filePath, 'utf8');
        console.log("Here 2")
        return content;
    } catch (error) {
        console.error(`Error reading specification for topic: ${topic}`, error);
        return `Error retrieving specification for topic: ${topic}`;
    }
  }
    


  const topic1 = "Algebra"; // You can change this to any other topic you want to test.
  const content = edexcelGCSEMathsSpecification(topic1);
  console.log(content);