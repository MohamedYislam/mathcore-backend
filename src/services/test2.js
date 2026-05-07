// Given data
let AB = 10; // in cm
let BC = 7;  // in cm
let angle_ABC_degrees = 85; // in degrees

// Convert angle to radians for JavaScript's Math functions
let angle_ABC_radians = (angle_ABC_degrees * Math.PI) / 180;

// a) Calculating the length of AC using the Law of Cosines
let AC_squared = Math.pow(AB, 2) + Math.pow(BC, 2) - 2 * AB * BC * Math.cos(angle_ABC_radians);
let AC = Math.sqrt(AC_squared);

// b) Calculating the area of triangle ABC
let area = 0.5 * AB * BC * Math.sin(angle_ABC_radians);

// Output results rounded to 3 significant figures
console.log("Length of AC:", AC.toFixed(3), "cm");
console.log("Area of triangle ABC:", area.toFixed(3), "cm^2");
