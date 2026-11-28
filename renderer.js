const canvas = document.getElementById("screen");
const shapeDrawer = canvas.getContext("2d");
let ticker = null;
var viewerDistance = 200; // this is how far the user is away from the screen

// this is the base coordinates for a wireframe cube (which is 20 by 20)
// this array will be manipulated (hopefully)
// each element of this array is in the form of: [p1x, p1y, p1z, p2x, p2y, p2z], which forms a line defined by p1 and p2
var cubeArray = [
  // this is for the edges on the bottom
  [0,0,0, 100,0,0],
  [100,0,0, 100,0,100],
  [100,0,100, 0,0,100],
  [0,0,100, 0,0,0],
  // this is for the top edges
  [0,100,0, 100,100,0],
  [100,100,0, 100,100,100],
  [100,100,100, 0,100,100],
  [0,100,100, 0,100,0],
  // this is for the side edges (these are also the vertices of the cube)
  [0,0,0, 0,100,0],
  [100,0,0, 100,100,0],
  [100,0,100, 100,100,100],
  [0,0,100, 0,100,100],
  
  // these are for the cube vectors (that represent the normal vectors)
  [50,100,50], // topNormal
  [50,0,50],   // bottomNormal
  [50,50,0],   // frontNormal
  [50,50,100], //backNormal
  [0,50,50],   // leftNormal
  [100,50,50]  // rightNormal
];


var cubeCenter = [50,50,50];

function renderSquare(p1x, p1y, p1z, p2x, p2y, p2z, p3x, p3y, p3z, p4x, p4y, p4z) {
  let point1x = Math.round((viewerDistance * p1x) / (p1z + viewerDistance));
  let point1y = Math.round((viewerDistance * p1y) / (p1z + viewerDistance));
  let point2x = Math.round((viewerDistance * p2x) / (p2z + viewerDistance));
  let point2y = Math.round((viewerDistance * p2y) / (p2z + viewerDistance));
  let point3x = Math.round((viewerDistance * p3x) / (p3z + viewerDistance));
  let point3y = Math.round((viewerDistance * p3y) / (p3z + viewerDistance));
  let point4x = Math.round((viewerDistance * p3x) / (p3z + viewerDistance));
  let point4y = Math.round((viewerDistance * p3y) / (p3z + viewerDistance));

  point1x += 250; // translate the coordinates by: adding 250, 250
  point1y = (point1y * -1) + 250;
  point2x += 250;
  point2y = (point2y * -1) + 250;
  point3x += 250;
  point3y = (point3y * -1) + 250;
  point4x += 250;
  point4y = (point4y * -1) + 250;
  
  shapeDrawer.beginPath();
  shapeDrawer.moveTo(point1x, point1y);
  shapeDrawer.lineTo(point2x, point2y);
  shapeDrawer.lineTo(point3x, point3y);
  shapeDrawer.closePath();
  shapeDrawer.fill();
  
  shapeDrawer.beginPath();
  shapeDrawer.moveTo(point3x, point3y);
  shapeDrawer.lineTo(point4x, point4y);
  shapeDrawer.lineTo(point1x, point1y);
  shapeDrawer.closePath();
  shapeDrawer.fill();
}

function renderLine(p1x, p1y, p1z, p2x, p2y, p2z, color) {
  let point1x = Math.round((viewerDistance * p1x) / (p1z + viewerDistance));
  let point1y = Math.round((viewerDistance * p1y) / (p1z + viewerDistance));
  
  let point2x = Math.round((viewerDistance * p2x) / (p2z + viewerDistance));
  let point2y = Math.round((viewerDistance * p2y) / (p2z + viewerDistance));
  
  point1x += 250; // translate the coordinates by: adding 250, 250
  point1y *= -1; // reversing the polarity because with default cordinates, positive means up, unlike in the canvas
  point1y += 250;

  point2x += 250;
  point2y *= -1;
  point2y += 250;
  
  if (color == false) {
    shapeDrawer.beginPath();
    shapeDrawer.strokeStyle = "#000000";
    shapeDrawer.moveTo(point1x, point1y);
    shapeDrawer.lineTo(point2x, point2y);
    shapeDrawer.stroke();
  } else if (color == true) {
    shapeDrawer.beginPath();
    shapeDrawer.strokeStyle = "#0000FF";
    shapeDrawer.moveTo(point1x, point1y);
    shapeDrawer.lineTo(point2x, point2y);
    shapeDrawer.stroke();
  }
}

function renderLineOrthographic(p1x, p1y, p1z, p2x, p2y, p2z) {
  p1x += 250; // translate the coordinates by: adding 250, 250
  p1y *= -1; // reversing the polarity because with default cordinates, positive means up, unlike in the canvas
  p1y += 250;

  p2x += 250;
  p2y *= -1;
  p2y += 250;
  
  shapeDrawer.beginPath();
  shapeDrawer.moveTo(p1x, p1y);
  shapeDrawer.lineTo(p2x, p2y);
  shapeDrawer.stroke();
}

function drawCube() {
  shapeDrawer.clearRect(0,0,500,500);
  
  // sides beside bottom vector: 0 , 1, 2, 3
  // sides beside top vector   : 4 , 5, 6, 7
  // sides beside front vector : 8 , 4, 9, 0
  // sides beside back vector  : 11, 6,10, 2
  // sides beside left vector  : 3 ,11, 7, 8
  // sides beside right vector : 1, 10, 5, 9 
  
  for (let i = 0; i < 12; i++) {
    renderLine(cubeArray[i][0], cubeArray[i][1], cubeArray[i][2], cubeArray[i][3], cubeArray[i][4], cubeArray[i][5], false);
  }

}


// this function works by rotating all the points, relative to the player head
// components is the vector component being modified (x or y), 0 means x, 1 means y
// Modifying x means left and right, modifying y means up and down, z always gets modified
// note that amount can be negative
function rotatePoints(component, amount) {
  shapeDrawer.clearRect(0,0,500,500);

  // increments in 0.5 degrees, default value for amount is 1
  var theta = (amount / 360) * Math.PI;

  let cosTheta = Math.cos(theta);
  let sinTheta = Math.sin(theta);

  // rotating each part of the cube around the player position
  // rotate each cube around the point (25,25,25)
  for (let i = 0; i < 12; i++) {
    let x1 = cubeArray[i][component];
    let z1 = cubeArray[i][2] + viewerDistance;

    // rotating point 1 (this is a clockwise matrix)
    let x1rotate = cosTheta * x1 + sinTheta * z1;
    let z1rotate = -1 * sinTheta * x1 + cosTheta * z1;

    // this is point 2
    let x2 = cubeArray[i][component + 3];
    let z2 = cubeArray[i][5] + viewerDistance;
    // rotating point 2
    let x2rotate = cosTheta * x2 + sinTheta * z2;
    let z2rotate = -1 * sinTheta * x2 + cosTheta * z2;
    
    // updating the values:
    cubeArray[i][component] = x1rotate;
    cubeArray[i][2] = z1rotate - viewerDistance;

    cubeArray[i][component + 3] = x2rotate;
    cubeArray[i][5] = z2rotate - viewerDistance;
  }
  
  // updating the normal vectors
  for (let i = 12; i < 18; i++) {
    // again: vectorX and vectorY are just variable names, they may not correspond to the actual
    // (x,y,z) cordinates of the point.
    let vectorX = cubeArray[i][component];
    let vectorZ = cubeArray[i][2] + viewerDistance;
    // this is a clockwise rotation matrix
    let xRotate = cosTheta * vectorX + sinTheta * vectorZ;
    let zRotate = -1 * sinTheta * vectorX + cosTheta * vectorZ;
    
    cubeArray[i][component] = xRotate;
    cubeArray[i][2] = zRotate - viewerDistance;
  }
  
  // finding how much the center changes, manipulating the x and z values
  // this is point 1
  let x1 = cubeCenter[component];
  let z1 = cubeCenter[2] + viewerDistance; // z value, relative to the player's camera
  // this is a clockwise rotation matrix
  let x1rotate = cosTheta * x1 + sinTheta * z1;
  let z1rotate = -1 * sinTheta * x1 + cosTheta * z1;
  
  cubeCenter[component] = x1rotate;
  cubeCenter[2] = z1rotate - viewerDistance;

  drawCube();
}


// compA and B determines whether the x,y,or z components get modified during the rotation
// comp is short for component, and 0 coresponds to the x getting modified, 1 to y, and 2 to z
// A=0, B=2 to make the rotation axis vertical
// A=0, B=1 to make the rotation axis front to back
// A=1, B=2 to make the rotation axis sideways
function rotateObject(amount, compA, compB) {
  // if amount is 1, the rotation amonut is 0.5 degrees 
  var theta = (amount / 360) * Math.PI;

  let cosTheta = Math.cos(theta);
  let sinTheta = Math.sin(theta);

  // rotating each part of the cube around the cube center, around the y axis (therefore, we manipulate the x and z values, and don't touch the y values).
  // rotate each cube around the point (25,25,25)
  for (let i = 0; i < 12; i++) { // this goes through each point
    // rotating point 1
    let x1 = cubeArray[i][compA] -= cubeCenter[compA];
    let y1 = cubeArray[i][compB] -= cubeCenter[compB];
    let x1rotate = cosTheta * x1 + sinTheta * y1;
    let y1rotate = -1 * sinTheta * x1 + cosTheta * y1;
    
    // rotating point 2
    let x2 = cubeArray[i][compA + 3] -= cubeCenter[compA];
    let y2 = cubeArray[i][compB + 3] -= cubeCenter[compB];
    let x2rotate = cosTheta * x2 + sinTheta * y2;
    let y2rotate = -1 * sinTheta * x2 + cosTheta * y2;
    
    // updating the values:
    cubeArray[i][compA] = x1rotate + cubeCenter[compA];
    cubeArray[i][compB] = y1rotate + cubeCenter[compB];

    cubeArray[i][compA + 3] = x2rotate + cubeCenter[compA];
    cubeArray[i][compB + 3] = y2rotate + cubeCenter[compB];
  }
  
  for (let i = 12; i < 18; i++) {
    let x = cubeArray[i][compA] -= cubeCenter[compA];
    let y = cubeArray[i][compB] -= cubeCenter[compB];
    let xRotate = cosTheta * x + sinTheta * y;
    let yRotate = -1 * sinTheta * x + cosTheta * y;
    
    cubeArray[i][compA] = xRotate + cubeCenter[compA];
    cubeArray[i][compB] = yRotate + cubeCenter[compB];
  }
  
  drawCube();
}

// "component" is the cordinate component that's going to be modified
// amount is the amount the person moves (can be negative)
function playerMove(component, amount) {
  // modifying the cube edges
  for (let i = 0; i < 12; i++) {
    cubeArray[i][component] += amount;
    cubeArray[i][component + 3] += amount;
  }
  // modifying the normal vectors
  for (let i = 12; i < 18; i++) {
    cubeArray[i][component] += amount;
  }
  cubeCenter[component] += amount;
  
  drawCube();
}

function rotateRight() {
  rotateObject(-3, 2, 0);
}
function rotateLeft() {
  rotateObject(3, 2, 0);
}


window.addEventListener('keydown', (event) => {
  if (event.key == 'j') {
    rotatePoints(0,2);
  } else if (event.key == 'l') {
    rotatePoints(0,-2);
  } else if (event.key == 'i') {
    rotatePoints(1,-2);
  } else if (event.key == 'k') {
    rotatePoints(1,2);
  // ------------------------------ //
  } else if (event.key == 'w') {
    playerMove(2, -10);
  } else if (event.key == 'a') {
    playerMove(0, 10);
  } else if (event.key == 's') {
    playerMove(2, 10);
  } else if (event.key == 'd') {
    playerMove(0, -10);
  } else if (event.key == 'q') {
    playerMove(1, -10);
  } else if (event.key == 'z') {
    playerMove(1, 10);
  }

} );







