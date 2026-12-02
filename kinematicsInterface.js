// This is the interface of the kinematics simulatior, and it deals with user input

var velocitySelector1x = document.getElementById("velocitySelector1x");
var velocitySelector1y = document.getElementById("velocitySelector1y");
var velocitySelector2x = document.getElementById("velocitySelector2x");
var velocitySelector2y = document.getElementById("velocitySelector2y");
var massSelector1 = document.getElementById("massSelector1");
var massSelector2 = document.getElementById("massSelector2");


velocitySelector1x.oninput = function() {
  if (simulationRunning == false) {
    circle1.xVelocityInitial = (this.value - 15) / 2;
    circle1.xVelocity = (this.value - 15) / 2;
    drawObjects();
  }
}
velocitySelector1y.oninput = function() {
  if (simulationRunning == false) {
    circle1.yVelocityInitial = -1 * (this.value - 15) / 2;
    circle1.yVelocity = -1 * (this.value - 15) / 2;
    drawObjects();
  }
}
velocitySelector2x.oninput = function() {
  if (simulationRunning == false) {
    circle2.xVelocityInitial = (this.value - 15) / 2;
    circle2.xVelocity = (this.value - 15) / 2;
    drawObjects();
  }
}
velocitySelector2y.oninput = function() {
  if (simulationRunning == false) {
    circle2.yVelocityInitial = (this.value - 15) / 2;
    circle2.yVelocity = -1 * (this.value - 15) / 2;
    drawObjects();
  }
}

massSelector1.oninput = function() {
  if (simulationRunning == false) {
    circle1.mass = this.value;
  }
}
massSelector2.oninput = function() {
  if (simulationRunning == false) {
    circle2.mass = this.value;
  }
}


function placeObjects(canvas, event) {
  // code taken from: (look below)
  let rect = canvas.getBoundingClientRect();
  let x = Math.floor(event.clientX - rect.left);
  let y = Math.floor(event.clientY - rect.top);

  // the scaling factor shows us how much we need to enlarge the coordinates, to match the 500 by 500 coordinates used by the shape drawer
  // since the canvas may not be 500x500 when displayed
  let scalingFactor = 500 / rect.width;
  
  x = Math.floor(x * scalingFactor);
  y = Math.floor(y * scalingFactor);

  if (circle1.onScreen && circle2.onScreen) {
    console.log("all circles have been placed");
  } else if (circle1.onScreen == false) {
    circle1.onScreen = true;
    circle1.xPos = x;
    circle1.yPos = y;
    drawObjects();
  } else if (circle2.onScreen == false) {
    circle2.onScreen = true;
    circle2.xPos = x;
    circle2.yPos = y;
    drawObjects();
  }
}


// code taken from: www.geeksforgeeks.org/javascript/how-to-get-the-coordinates-of-a-mouse-click-on-a-canvas-element/
canvas.addEventListener("mousedown", function (event) {
  if (simulationRunning == false) {
    placeObjects(canvas, event);
  }
});

// ------ Done dealing with the user setting parameters




