// These are the calculations required for the kinematics simulator, and this draws the shapes, and actually starts the simulation
// this is the main file
// All the interface file does is modify variables here

const canvas = document.getElementById("physicsSim");
const shapeDrawer = canvas.getContext("2d");
const circleRadius = 20;

let ticker = null;
let simulationRunning = false;

// circles are the things that will be colliding
let circle1 = {
  // color: red
  xVelocityInitial: 2, yVelocityInitial: 0,
  xVelocity: 2, yVelocity: 0,
  xPos: 250, yPos: 100,
  mass: 1,
  onScreen: false
};

let circle2 = {
  // color: blue
  xVelocityInitial: -2, yVelocityInitial: 0,
  xVelocity: -2, yVelocity: 0,
  xPos: 250, yPos: 400,
  mass: 1,
  onScreen: false
};

let finalVelocity1 = 0;
let finalVelocity2 = 0;

var collisionCooldown = 0;

function drawObjects() {
  shapeDrawer.clearRect(0,0,500,500);
  // circle1 is red
  if (circle1.onScreen) {
    shapeDrawer.beginPath();
    shapeDrawer.arc(circle1.xPos, circle1.yPos, circleRadius, 0, Math.PI * 2);
    shapeDrawer.fillStyle = '#ff0230';
    shapeDrawer.fill();
    shapeDrawer.closePath();
    
    // this draws the direction line:
    shapeDrawer.beginPath();
    shapeDrawer.moveTo(circle1.xPos, circle1.yPos);
    shapeDrawer.lineTo(circle1.xPos + Math.round(circle1.xVelocity * 10), circle1.yPos + Math.round(circle1.yVelocity * 10));
    shapeDrawer.stroke();
  }

  // circle2 is blue
  if (circle2.onScreen) {
    shapeDrawer.beginPath();
    shapeDrawer.arc(circle2.xPos, circle2.yPos, circleRadius, 0, Math.PI * 2);
    shapeDrawer.fillStyle = '#3269ff';
    shapeDrawer.fill();
    shapeDrawer.closePath();

    // this draws the direction line:
    shapeDrawer.beginPath();
    shapeDrawer.moveTo(circle2.xPos, circle2.yPos);
    shapeDrawer.lineTo(circle2.xPos + Math.round(circle2.xVelocity * 10), circle2.yPos + Math.round(circle2.yVelocity * 10));
    shapeDrawer.stroke();
  }
}

// this takes in 2 masses, and 2 velocities, and calculates the final velocities
// requires: one velocity is positive, one velocity is negative (or equal to 0).
function collisionWithMass(mass1, mass2, initialVelocity1, initialVelocity2) {
  // formulae taken from: en.wikipedia.org/wiki/Elastic_collision#One-dimensional_Newtonian 
  var value1 = 1 / (mass1 + mass2); // this is just a value used in calculations
  finalVelocity1 = ((mass1 - mass2) * initialVelocity1 * value1) + (2 * mass2 * initialVelocity2 * value1);
  finalVelocity2 = ((mass2 - mass1) * initialVelocity2 * value1) + (2 * mass1 * initialVelocity1 * value1);
}



// this takes in 2 non-zero vectors (assuming the 2 vectors are on the same line)
// then: if the vectors are facing opposite directions, function returns a true, else, returns false
function vectorsOpposite(vector1x, vector1y, vector2x, vector2y) {
  if (vector1x != 0 && vector2x != 0) {
    if ((vector1x < 0) !== (vector2x < 0)) {
      return true;
    } else {
      return false;
    }
  } else { // this assumes vector1y and vector2y aren't equal to 0
    if ((vector1y < 0) !== (vector2y < 0)) {
      return true;
    } else {
      return false;
    }
  }
}

// this function gets the velocities and positions, processes the collision, then modifies the velocity variables
// requires: the 2 circles aren't in the same place
// side effects: modifies the velocities of circle1 and circle2
function simulateCollision() {
  // the line of impact is the vector that connects the 2 centers of the circles, and points from circle1 to circle2
  var lineOfImpactX = circle2.xPos - circle1.xPos;
  var lineOfImpactY = circle2.yPos - circle1.yPos;
  var lineOfImpactM = Math.sqrt(lineOfImpactX ** 2 + lineOfImpactY ** 2);
  // these are the x and y components of the unit vector that points in the direction of lineOfImpact
  var lineOfImpactUnitX = lineOfImpactX / lineOfImpactM;
  var lineOfImpactUnitY = lineOfImpactY / lineOfImpactM;
  
  // This part projects the velocity vector onto the lineOfImpact vector
  var scalingFactor1 = (lineOfImpactX * circle1.xVelocity + lineOfImpactY * circle1.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2);
  // above: the scaling factor is used for the projection calculation
  var proj1x = scalingFactor1 * lineOfImpactX;
  var proj1y = scalingFactor1 * lineOfImpactY;
  var proj1M = Math.abs(scalingFactor1 * lineOfImpactM);
  // Below: this gets the vector that is perpendicular to the projection onto lineOfImpact. These vectors will be unchanged
  var perp1x = circle1.xVelocity - proj1x;
  var perp1y = circle1.yVelocity - proj1y;
  
  // doing the same thing above, but for the second velocity vector
  var scalingFactor2 = (lineOfImpactX * circle2.xVelocity + lineOfImpactY * circle2.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2);
  var proj2x = scalingFactor2 * lineOfImpactX;
  var proj2y = scalingFactor2 * lineOfImpactY;
  var proj2M = Math.abs(scalingFactor2 * lineOfImpactM);
  var perp2x = circle2.xVelocity - proj2x;
  var perp2y = circle2.yVelocity - proj2y;

  
  // checks if proj1 was in a negative direction (relative to the lineOfImpact). then, we set the magnitude to negative.
  if (vectorsOpposite(proj1x, proj1y, lineOfImpactX, lineOfImpactY)) {
    proj1M *= -1;
  }
  if (vectorsOpposite(proj2x, proj2y, lineOfImpactX, lineOfImpactY)) {
    proj2M*= -1;
  }
  
  collisionWithMass(circle1.mass, circle2.mass, proj1M, proj2M);

  circle1.xVelocity = perp1x + finalVelocity1 * lineOfImpactUnitX;
  circle1.yVelocity = perp1y + finalVelocity1 * lineOfImpactUnitY;

  circle2.xVelocity = perp2x + finalVelocity2 * lineOfImpactUnitX;
  circle2.yVelocity = perp2y + finalVelocity2 * lineOfImpactUnitY;
}

function simulationLoop() {
  circle1.xPos += Math.round(circle1.xVelocity * 10) / 10;
  circle1.yPos += Math.round(circle1.yVelocity * 10) / 10;

  circle2.xPos += Math.round(circle2.xVelocity * 10) / 10;
  circle2.yPos += Math.round(circle2.yVelocity * 10) / 10;
  
  drawObjects();

  // checks if the circles are close enough
  if ( ((circle1.xPos - circle2.xPos) ** 2 + (circle1.yPos - circle2.yPos) ** 2) < (circleRadius * 2) ** 2) {
    if (collisionCooldown == 0) {
      simulateCollision();
      collisionCooldown = 20;
    }
  }
  if (collisionCooldown > 0) {
    collisionCooldown--;
  }
  
}

function startSimulation() {
  if (ticker == null) {
    ticker = setInterval(simulationLoop, 20);
  }
}

function reset() {
  circle1.onScreen = false;
  circle2.onScreen = false;
  
  circle1.xVelocity = circle1.xVelocityInitial;
  circle1.yVelocity = circle1.yVelocityInitial;

  circle1.xPos = 0;
  circle1.yPos = 0;

  circle2.xVelocity = circle2.xVelocityInitial;
  circle2.yVelocity = circle2.yVelocityInitial;

  circle2.xPos = 0;
  circle2.yPos = 0;

  shapeDrawer.clearRect(0,0,500,500);
  
  if (ticker != null) {
    clearInterval(ticker);
    ticker = null;
  }
}

// Below: this function is used to simulate collisions if the 2 objects are the same mass (not used)
/*
function simulateCollision() {
  var lineOfImpactX = circle1.xPos - circle2.xPos;
  var lineOfImpactY = circle1.yPos - circle2.yPos;

  var proj1x = ((lineOfImpactX * circle1.xVelocity + lineOfImpactY * circle1.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2)) * lineOfImpactX;
  var proj1y = ((lineOfImpactX * circle1.xVelocity + lineOfImpactY * circle1.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2)) * lineOfImpactY;
  var perp1x = circle1.xVelocity - proj1x;
  var perp1y = circle1.yVelocity - proj1y;
  
  var proj2x = ((lineOfImpactX * circle2.xVelocity + lineOfImpactY * circle2.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2)) * lineOfImpactX;
  var proj2y = ((lineOfImpactX * circle2.xVelocity + lineOfImpactY * circle2.yVelocity) / (lineOfImpactX ** 2 + lineOfImpactY ** 2)) * lineOfImpactY;
  var perp2x = circle2.xVelocity - proj2x;
  var perp2y = circle2.yVelocity - proj2y;

  circle1.xVelocity = Math.floor(perp1x + proj2x);
  circle1.yVelocity = Math.floor(perp1y + proj2y);

  circle2.xVelocity = Math.floor(perp2x + proj1x);
  circle2.yVelocity = Math.floor(perp2y + proj1y);
}
*/
