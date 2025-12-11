/* ================= CONSTANTES ================= */
const UI_HEIGHT = 180; 
const CANVAS_WIDTH = window.innerWidth;
const CANVAS_HEIGHT = window.innerHeight - UI_HEIGHT;

const PADDLE_WIDTH = 15, PADDLE_HEIGHT = 120, PADDLE_SPEED = 8;
const BALL_RADIUS = 10, BALL_BASE_SPEED = 4, BALL_MAX_SPEED = 7, BALL_SPEED_INC = 0.3;
const MAX_ANGLE = Math.PI/6, TRAIL_ALPHA = 0.2;

let USE_AI = false, AI_SPEED = 6;

/* ================= CANVAS ================= */
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

/* ================= INPUT ================= */
const keys = {};
window.addEventListener("keydown", e => keys[e.key]=true);
window.addEventListener("keyup", e => keys[e.key]=false);

/* ================= PADDLE ================= */
function Paddle(x){
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
    this.x = x;
    this.y = CANVAS_HEIGHT/2 - this.height/2;
    this.speed = PADDLE_SPEED;
    this.glowTimer = 0;

    this.update = function(upKey, downKey){
        if(keys[upKey] && this.y>0) this.y -= this.speed;
        if(keys[downKey] && this.y+this.height<CANVAS_HEIGHT) this.y += this.speed;
    };

    this.draw = function(){
        ctx.shadowBlur = this.glowTimer>0?20:0;
        ctx.shadowColor = "#00ffff";
        ctx.fillStyle = this.glowTimer>0?"#00ffff":"#ffffff";
        ctx.fillRect(this.x,this.y,this.width,this.height);
        if(this.glowTimer>0) this.glowTimer--;
    };
}

/* ================= BALL ================= */
function Ball(){
    this.radius = BALL_RADIUS;
    this.reset();
}
Ball.prototype.reset = function(){
    this.x = CANVAS_WIDTH/2;
    this.y = CANVAS_HEIGHT/2;
    this.vx = Math.random()>0.5?BALL_BASE_SPEED:-BALL_BASE_SPEED;
    this.vy = (Math.random()*4-2)||1;
};
Ball.prototype.update = function(){
    this.x += this.vx;
    this.y += this.vy;
    if(this.y <= this.radius || this.y >= CANVAS_HEIGHT-this.radius) this.vy*=-1;

    if(this.x - this.radius < paddleLeft.x + paddleLeft.width &&
       this.y > paddleLeft.y && this.y < paddleLeft.y + paddleLeft.height && this.vx<0)
       handlePaddleCollision(this,paddleLeft,1);

    if(this.x + this.radius > paddleRight.x &&
       this.y > paddleRight.y && this.y < paddleRight.y + paddleRight.height && this.vx>0)
       handlePaddleCollision(this,paddleRight,-1);

    if(this.x<0){scoreRight++; updateScore(); this.reset();}
    if(this.x>CANVAS_WIDTH){scoreLeft++; updateScore(); this.reset();}
};
Ball.prototype.draw=function(){
    ctx.beginPath();
    ctx.fillStyle="#00ffff";
    ctx.shadowBlur=15; ctx.shadowColor="#00ffff";
    ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
};

/* ================= COLLISION ================= */
function handlePaddleCollision(ball,paddle,direction){
    let collidePoint = ball.y - (paddle.y + paddle.height/2);
    collidePoint /= (paddle.height/2);
    let angle = collidePoint * MAX_ANGLE;
    let speed = Math.min(Math.sqrt(ball.vx**2 + ball.vy**2) + BALL_SPEED_INC, BALL_MAX_SPEED);
    ball.vx = speed * Math.cos(angle) * direction;
    ball.vy = speed * Math.sin(angle);
    ball.x = direction===1? paddle.x + paddle.width + ball.radius : paddle.x - ball.radius;
    paddle.glowTimer = 15;
}

/* ================= OBJECTS ================= */
const paddleLeft = new Paddle(30);
const paddleRight = new Paddle(CANVAS_WIDTH - 45);
const ball = new Ball();
let scoreLeft=0, scoreRight=0;

/* ================= UPDATE SCORE ================= */
const scoreLeftDiv = document.getElementById("scoreLeft");
const scoreRightDiv = document.getElementById("scoreRight");
function updateScore(){
    scoreLeftDiv.textContent = scoreLeft;
    scoreRightDiv.textContent = scoreRight;
}

/* ================= AI ================= */
function updateAI(){
    if(!USE_AI) return;
    let center = paddleRight.y + paddleRight.height/2;
    let error;
    if(AI_SPEED<=6) error = Math.random()*30;   // Facile
    else if(AI_SPEED<=9) error = Math.random()*15; // Moyen
    else error = Math.random()*5;               // Difficile

    if(ball.vx>0){
        if(ball.y < center - error) paddleRight.y -= AI_SPEED;
        else if(ball.y > center + error) paddleRight.y += AI_SPEED;
    }
    paddleRight.y = Math.max(0, Math.min(paddleRight.y, CANVAS_HEIGHT - paddleRight.height));
}

/* ================= GAME LOOP ================= */
let gameFrame;
function gameLoop(){
    ctx.fillStyle=`rgba(0,0,0,${TRAIL_ALPHA})`;
    ctx.fillRect(0,0,CANVAS_WIDTH,CANVAS_HEIGHT);

    paddleLeft.update("z","s");
    if(!USE_AI) paddleRight.update("ArrowUp","ArrowDown");
    updateAI();

    ball.update();
    paddleLeft.draw();
    paddleRight.draw();
    ball.draw();

    gameFrame = requestAnimationFrame(gameLoop);
}

/* ================= MENU & BACK ================= */
const menu = document.getElementById("menu");
const backBtn = document.getElementById("backBtn");
const aiLevelSelect = document.getElementById("aiLevel");

function startGame(solo){
    USE_AI = !!solo;
    let level = parseInt(aiLevelSelect.value,10) || 6;
    switch(level){
        case 4: AI_SPEED = 4; break;
        case 6: AI_SPEED = 7; break;
        case 9: AI_SPEED = 12; break;
        default: AI_SPEED = 7;
    }

    menu.style.display="none";
    canvas.style.display="block";
    backBtn.style.display="block";
    scoreLeft=0; scoreRight=0;
    updateScore();
    paddleLeft.y = CANVAS_HEIGHT/2 - PADDLE_HEIGHT/2;
    paddleRight.y = CANVAS_HEIGHT/2 - PADDLE_HEIGHT/2;
    ball.reset();
    cancelAnimationFrame(gameFrame);
    gameLoop();
}

document.getElementById("soloBtn").onclick=()=>startGame(true);
document.getElementById("multiBtn").onclick=()=>startGame(false);

backBtn.onclick=()=>{
    cancelAnimationFrame(gameFrame);
    canvas.style.display="none";
    backBtn.style.display="none";
    menu.style.display="flex";
};
