const { gptService } = require('./services');
// const { userQueryCategoriseSpecificationGCSE } = require('./context.js');



function userQueryCategoriseSpecificationGCSE(userMessage, board="Edexcel") {
    if (board === "Edexcel") {
        return `
        You are an AI specialised in analysing math queries for Edexcel GCSE students. Categorise the question into ONLY ONE of the following areas:

        1. Number
        2. Algebra
        3. Ratio Proportion and Rates of Change
        4. Geometry and Measures
        5. Statistics and Probability
        6. Others

        Choose the ONE category that is closest to the query.
        Respond only as a JSON object, e.g., "{topic: subject}".
        
        User Query: ${userMessage}
        `;
    }
    else if (board === "Cambridge") {
        // Replace with the specific prompt for Cambridge. For the sake of example, I'll use a generic placeholder.
        return `
        You are an AI specialised in analysing math queries for Cambridge IGCSE students. Categorise the question into ONLY ONE of the following areas:

        C1. Number, Venn Diagrams 
        C2. Algebra
        C3. Graphs Function and Calculus
        C4. Geometry and Measures
        C5. Pythagoras, Trigonometry and Vector
        C6. Statistics and Probability
        7. Others
        
        User Query: """
         ${userMessage}
        """

        Choose the ONE category that is closest to the query.
        Respond only as a JSON object, e.g, for numbers, "{section : 1}" for Algebra "{section: 2}"

        `;
    }
    else {
        // Default or unknown board handling. You can customize this part as needed.
        return ` `
    }
}

async function categorizeUserQuery(userMessage, board="Cambridge") {
    // Use the imported function to generate the context
    const context = userQueryCategoriseSpecificationGCSE(userMessage, board);
    console.log(context, "<context")
    try {
        let response = await gptService(context, 0.2, "gpt-4");
        console.log(response, "<<<response")
        console.log(response.data, "<<response.data")
        console.log(response.data.choices[0].message.content, "<<<responde.data.choices[0].message.content")
        console.log(JSON.parse(response.data.choices[0].message.content), "<<JSON parsse");
    } catch (error) {
        console.error("Error calling gptService with user query:", error);
    }
}

const userQuestion1 = `
1. Set epsiolon = {3, 5, 6, 8, 9, 11, 12, 14, 15}
A = { Even numbers}
B = { multiple of 3}

Write down the elements of the following sets:
a) A ∪ B
b) A ∩ B
`;


const userQuestion2 = `
2)	The Venn diagram below shows the sets A, B, C and the universal set epsilon								
									
	(Let me describe the image for you)								
	We have a square with 3 circles, set A, set B, and set C.								
	A = {8, 5, 2, 4}								
	B = {6, 3, 2, 5}								
	C= {7, 3, 4, 2}								
	and outside of all of this we have the number 1, not in any set, but within the unversal set epsiolon.								
									
									
	a)	n(A U C)							
	b)	n(B  ∩ C')							
	c)	n(A' U B U C)							
`

const userQuestion3 = `
3)	epsillon = {students in Hilltop College}			
	B = {Students in basketball club}			
	C = {students in cycling club}			
	F = {Students in football club}			
				
	Write a statement to interpet each of the following pieces of information.			
				
	a) n( B ∩ F) = 0			
	b) n(C ∪ F) = 25			
				
				
`

categorizeUserQuery(userQuestion3, "Cambridge");
