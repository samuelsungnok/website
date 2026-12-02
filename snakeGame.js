const canvas = document.getElementById("gameDisplay");
const shapeDrawer = canvas.getContext("2d");

let ticker = null;

let direction = 1;
let lengthIncreasing = false;
let difficultyHard = false;
let playerDied = true;

const segmentSize = 20;
// canvasWidth is the size of the canvas, in snake segments
const canvasWidth = 25;
const canvasHeight = 25;

// cordinates go from 0 to 24, the rightmost element is the front of the snake
let snakeSegmentsX = [2, 3];
let snakeSegmentsY = [10, 10];
let arrayLength = 2;

let appleX = 10;
let appleY = 10;

function drawSnake() {
  for (let i = 0; i < arrayLength; i++) {
    shapeDrawer.beginPath();
    // x, y, width, height
    shapeDrawer.rect(segmentSize * snakeSegmentsX[i], segmentSize * snakeSegmentsY[i], segmentSize, segmentSize);
    shapeDrawer.fillStyle = '#96D63E';
    shapeDrawer.fill();
    shapeDrawer.closePath();
    
    shapeDrawer.beginPath();
    shapeDrawer.strokeStyle = 'black';
    shapeDrawer.lineWidth = 2;
    shapeDrawer.strokeRect(segmentSize * snakeSegmentsX[i], segmentSize * snakeSegmentsY[i], segmentSize, segmentSize);
    shapeDrawer.closePath();
  }
  
  shapeDrawer.rect(segmentSize * appleX, segmentSize * appleY, segmentSize, segmentSize);
  shapeDrawer.fillStyle = '#FF0000';
  shapeDrawer.fill();
  shapeDrawer.closePath();
}

function gameLoop() {
  shapeDrawer.clearRect(0,0,500,500);
  
  if (lengthIncreasing == false && direction != -1) {
    // this part moves each element left, and gets rid of the left most element
    // (this deletes the back of the snake)
    // this leaves a free spot in the array, at the front, and the free spot gets modified
    for (let i = 0; i < arrayLength - 1; i++) {
      snakeSegmentsX[i] = snakeSegmentsX[i + 1];
      snakeSegmentsY[i] = snakeSegmentsY[i + 1];
    }
  } else if (lengthIncreasing && direction != -1){
    // if the snake is growing, then all that happens is a new element is added
    // to the right of the array, with the right being the front of the snake
    arrayLength++;
    if (difficultyHard) {
      document.getElementById("scoreboard").innerText = ("Difficulty: Hard, Length: " + arrayLength);
    } else {
      document.getElementById("scoreboard").innerText = ("Difficulty: Normal, Length: " + arrayLength);
    }
  }
  
  
  // This part modifies the right-most element of the array, and this element
  // represents the snake's head.
  if (direction == 0) { //moving up
    snakeSegmentsX[arrayLength - 1] = snakeSegmentsX[arrayLength - 2];
    snakeSegmentsY[arrayLength - 1] = snakeSegmentsY[arrayLength - 2] - 1;
  } else if (direction == 1) { // moving right
    snakeSegmentsX[arrayLength - 1] = snakeSegmentsX[arrayLength - 2] + 1;
    snakeSegmentsY[arrayLength - 1] = snakeSegmentsY[arrayLength - 2];
  } else if (direction == 2) { // moving down
    snakeSegmentsX[arrayLength - 1] = snakeSegmentsX[arrayLength - 2];
    snakeSegmentsY[arrayLength - 1] = snakeSegmentsY[arrayLength - 2] + 1;
  } else if (direction == 3) { // moving left
    snakeSegmentsX[arrayLength - 1] = snakeSegmentsX[arrayLength - 2] - 1;
    snakeSegmentsY[arrayLength - 1] = snakeSegmentsY[arrayLength - 2];
  }

  lengthIncreasing = false;
    
  // if the snake eats an apple
  if (snakeSegmentsX[arrayLength - 1] == appleX && snakeSegmentsY[arrayLength - 1] == appleY) {
    appleX = Math.floor(Math.random(0, canvasWidth) * canvasWidth);
    appleY = Math.floor(Math.random(0, canvasHeight) * canvasHeight);
    lengthIncreasing = true;
  }

  drawSnake();
  
  // checking if the snake has hit the borders
  if (snakeSegmentsX[arrayLength - 1] < 0 || snakeSegmentsX[arrayLength - 1] > canvasWidth - 1 ||
      snakeSegmentsY[arrayLength - 1] < 0 || snakeSegmentsY[arrayLength - 1] > canvasHeight - 1) {
    stop();
  }

  for (let i = 0; i < arrayLength - 1; i++) {
    if ((snakeSegmentsX[arrayLength - 1] == snakeSegmentsX[i]) && (snakeSegmentsY[arrayLength - 1] == snakeSegmentsY[i])) {
      stop();
    }
  }
}


function start(difficulty) {
  if (playerDied) {
    direction = -1;
    
    // resetting all the variables
    snakeSegmentsX = [2, 3];
    snakeSegmentsY = [10, 10];
    appleX = 10;
    appleY = 10;
    arrayLength = 2;
    
    
    shapeDrawer.clearRect(0,0,500,500);
    drawSnake();

    playerDied = false;
    
    if (difficulty == 1) {
      document.getElementById("scoreboard").innerText = ("Difficulty: Normal, Length: " + arrayLength);
      difficultyHard = false;
      ticker = setInterval(gameLoop, 125);
    } if (difficulty == 2) {
      document.getElementById("scoreboard").innerText = ("Difficulty: Hard, Length: " + arrayLength);
      difficultyHard = true;
      ticker = setInterval(gameLoop, 75);
    }
  }
}

// all this does is stop the player if the died
function stop() {
  playerDied = true;
  clearInterval(ticker);
  ticker = null;
}


window.addEventListener('keydown', (event) => {
  if (event.key == 'w') {
    if (direction != 2) { direction = 0; }
  } else if (event.key == 'd') {
    if (direction != 3) { direction = 1; }
  } else if (event.key == 's') {
    if (direction != 0) { direction = 2; }
  } else if (event.key == 'a') {
    if (direction != 1) { direction = 3; }
  }
} );


function move(parameter) {
  if (parameter == 0) {
    if (direction != 2) { direction = 0; }
  } else if (parameter == 2) {
    if (direction != 3) { direction = 1; }
  } else if (parameter == 3) {
    if (direction != 0) { direction = 2; }
  } else if (parameter == 1) {
    if (direction != 1) { direction = 3; }
  }
}
