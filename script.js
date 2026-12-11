const max_boards = 7;
AFRAME.registerComponent("window", {
    schema: {
        position: { type: "vec3", default: { x: 0, y: 0, z: 0 } },
        rotation: { type: "vec3", default: { x: 0, y: 0, z: 0 } },
        width: { type: "number", default: 4 },
        height: { type: "number", default: 4 },
        boards: { type: "number", default: 0 }

    },
    init: function () {
        //create window frame
        this.isPlayerNearThisWindow = false;
        this.debounce = 0;
        this.canBeBoarded = true;
        this.textActive = false;
        let bottomframe = document.createElement("a-box");
        bottomframe.setAttribute("position", `${this.data.position.x} ${this.data.position.y + 0.5} ${this.data.position.z}`);
        bottomframe.setAttribute("rotation", `${this.data.rotation.x} ${this.data.rotation.y} ${this.data.rotation.z}`);
        bottomframe.setAttribute("width", this.data.width);
        bottomframe.setAttribute("height", 1);
        bottomframe.setAttribute("depth", 1);
        bottomframe.setAttribute("color", "#3c3636");
        bottomframe.setAttribute("static-body", "shape: box;")
        this.el.appendChild(bottomframe);

        let leftframe = document.createElement("a-box");
        leftframe.setAttribute("position", `${this.data.position.x - this.data.width / 2 + 0.25} ${this.data.position.y + 2} ${this.data.position.z}`);
        leftframe.setAttribute("rotation", `${this.data.rotation.x} ${this.data.rotation.y} ${this.data.rotation.z}`);
        leftframe.setAttribute("width", 0.5);
        leftframe.setAttribute("height", 2);
        leftframe.setAttribute("depth", 1);
        leftframe.setAttribute("color", "#3c3636");
        leftframe.setAttribute("static-body", "shape: box;")

        this.el.appendChild(leftframe);

        let rightframe = document.createElement("a-box");
        rightframe.setAttribute("position", `${this.data.position.x + this.data.width / 2 - 0.25} ${this.data.position.y + 2} ${this.data.position.z}`);
        rightframe.setAttribute("rotation", `${this.data.rotation.x} ${this.data.rotation.y} ${this.data.rotation.z}`);
        rightframe.setAttribute("width", 0.5);
        rightframe.setAttribute("height", 2);
        rightframe.setAttribute("depth", 1);
        rightframe.setAttribute("color", "#3c3636");
        rightframe.setAttribute("static-body", "shape: box;")
        this.el.appendChild(rightframe);

        let topframe = document.createElement("a-box");
        topframe.setAttribute("position", `${this.data.position.x} ${this.data.position.y + 3.5} ${this.data.position.z}`);
        topframe.setAttribute("rotation", `${this.data.rotation.x} ${this.data.rotation.y} ${this.data.rotation.z}`);
        topframe.setAttribute("width", this.data.width);
        topframe.setAttribute("height", 1);
        topframe.setAttribute("depth", 1);
        topframe.setAttribute("color", "#3c3636");
        topframe.setAttribute("static-body", "shape: box;");
        this.el.appendChild(topframe);

        for (let i = 0; i < this.data.boards; i++) {
            let board = document.createElement("a-box");
            let boardHeight = ((i + 1) / this.data.boards) + ((0.5*(this.data.boards-1)) / this.data.boards);
            let spacingmultipler = 2
            board.setAttribute("position", `${this.data.position.x} ${this.data.position.y + 1 + spacingmultipler*(boardHeight) - spacingmultipler*0.5} ${this.data.position.z + 0.5}`);
            //board height can be represented by the equation: (i/boards + 0.5(boards-1)/boards) 
            //board.setAttribute("rotation", `0 0 0`);
            board.setAttribute("rotation", `${this.data.rotation.x} ${this.data.rotation.y} ${this.data.rotation.z + (Math.random() - 0.5) * 20}`)
            board.setAttribute("width", this.data.width - 1 + 0.5);
            board.setAttribute("height", 0.3);
            board.setAttribute("depth", 0.1);
            board.setAttribute("color", "#895129");
            board.setAttribute("static-body", "shape: box;")
            this.el.appendChild(board);
        }

    },

    tick: function (time, timeDelta) {
        this.canBeBoarded = this.data.boards < max_boards;

        if (this.el.getAttribute("position").distanceTo(actualplayer.getPosition()) < 3 && Math.abs(this.el.getAttribute("position").y- actualplayer.getPosition().y) < this.data.height) {
            if (!this.isPlayerNearThisWindow) {
                
                if (this.canBeBoarded) { // if player is near window and its not full
                this.isPlayerNearThisWindow = true;
                windowsNearPlayer++;
                this.textActive = true;
                updateBoardText()
                } 
                
                
            }
            if (interactkey) { // f key pressed, attempt to board. if 
                if (this.canBeBoarded) {
                if(this.debounce <= 0 ){
                        this.debounce = 60
                        this.el.appendChild(newBoardElement(this.data))
                        this.data.boards++;
                        actualplayer.points += 10;
                        updatePointsText();
                        
                    } else {
                        this.debounce -= timeDelta/16;
                    }
                } else if (this.textActive) { // board is filled while we build
                    this.textActive = false;
                    windowsNearPlayer--;
                    updateBoardText()
                }
            }
            
            

        } else { // player is not near this window
            if (this.textActive) {
                this.isPlayerNearThisWindow = false;
                windowsNearPlayer--;
                this.textActive = false;
                updateBoardText()
            }
        }

    }

})

AFRAME.registerComponent("bars", {
    schema: {
        position: { type: "vec3", default: { x: 0, y: 0, z: 0 } },
        rotation: { type: "vec3", default: { x: 0, y: 0, z: 0 } },
    },
    init: function () {
        let leftbar = document.createElement("a-cylinder");
        leftbar.setAttribute("position", `${this.data.position.x - 0.25} ${this.data.position.y + 1.75} ${this.data.position.z}`);
        leftbar.setAttribute("radius", "0.1");
        leftbar.setAttribute("height", "3.5");
        leftbar.setAttribute("color", "#000");
        leftbar.setAttribute("static-body", "shape: cylinder;")
        let rightbar = document.createElement("a-cylinder");
        rightbar.setAttribute("position", `${this.data.position.x + 0.25} ${this.data.position.y + 1.75} ${this.data.position.z}`);
        rightbar.setAttribute("radius", "0.1");
        rightbar.setAttribute("height", "3.5");
        rightbar.setAttribute("color", "#000");
        rightbar.setAttribute("static-body", "shape: cylinder;")
        let topbar = document.createElement("a-box");
        topbar.setAttribute("position", `${this.data.position.x} ${this.data.position.y + 3.75} ${this.data.position.z}`);
        topbar.setAttribute("width", "1");
        topbar.setAttribute("height", "0.5");
        topbar.setAttribute("depth", "1");
        topbar.setAttribute("color", "#3c3636");
        topbar.setAttribute("static-body", "shape: box;");
        this.el.appendChild(leftbar);
        this.el.appendChild(rightbar);
        this.el.appendChild(topbar);

    }
})

AFRAME.registerComponent("bookshelf", {
    init: function () {

        for (let i = 0; i < 3; i++) {


            let cylinder1 = document.createElement("a-cylinder");
            cylinder1.setAttribute("color", "#000");
            cylinder1.setAttribute("radius", "0.1");
            cylinder1.setAttribute("position", `-1 ${0.5 + i} -0.5`);
            cylinder1.setAttribute("static-body", "shape: cylinder;")

            let cylinder2 = document.createElement("a-cylinder");
            cylinder2.setAttribute("color", "#000");
            cylinder2.setAttribute("radius", "0.1");
            cylinder2.setAttribute("position", `1 ${0.5 + i} -0.5`);
            cylinder2.setAttribute("static-body", "shape: cylinder;")

            let cylinder3 = document.createElement("a-cylinder");
            cylinder3.setAttribute("color", "#000");
            cylinder3.setAttribute("radius", "0.1");
            cylinder3.setAttribute("position", `-1 ${0.5 + i} 0.5`);
            cylinder3.setAttribute("static-body", "shape: cylinder;")

            let cylinder4 = document.createElement("a-cylinder");
            cylinder4.setAttribute("color", "#000");
            cylinder4.setAttribute("radius", "0.1");
            cylinder4.setAttribute("position", `1 ${0.5 + i} 0.5`);
            cylinder4.setAttribute("static-body", "shape: cylinder;")

            let box = document.createElement("a-box");
            box.setAttribute("position", `${0} ${1 + i} ${0}`);
            box.setAttribute("height", "0.1");
            box.setAttribute("depth", "1.25");
            box.setAttribute("width", "2.25");
            box.setAttribute("color", "#895129");
            box.setAttribute("static-body", "shape: box;");
            this.el.appendChild(cylinder1);
            this.el.appendChild(cylinder2);
            this.el.appendChild(cylinder3);
            this.el.appendChild(cylinder4);
            this.el.appendChild(box);
        }


    }
});

AFRAME.registerComponent("crates", {
    init: function () {
        let box1 = document.createElement("a-box");
        box1.setAttribute("position", `${0} ${0} ${0}`);
        box1.setAttribute("color", "#895129");
        box1.setAttribute("opacity", "0.8");
        box1.setAttribute("static-body", "shape: box;");
        this.el.appendChild(box1);
        let innerbox1 = document.createElement("a-box");
        innerbox1.setAttribute("position", `${0} ${0} ${0}`);
        innerbox1.setAttribute("color", "#000");
        innerbox1.setAttribute("width", "0.8");
        innerbox1.setAttribute("height", "0.8");
        innerbox1.setAttribute("depth", "0.8");
        innerbox1.setAttribute("static-body", "shape: box;");
        this.el.appendChild(innerbox1);

        let box2 = document.createElement("a-box");
        box2.setAttribute("position", `${0} ${1} ${0}`);
        box2.setAttribute("color", "#895129");
        box2.setAttribute("opacity", "0.8");
        box2.setAttribute("rotation", "0 15 0");
        box2.setAttribute("static-body", "shape: box;");
        this.el.appendChild(box2);

        let innerbox2 = document.createElement("a-box");
        innerbox2.setAttribute("position", `${0} ${1} ${0}`);
        innerbox2.setAttribute("color", "#000");
        innerbox2.setAttribute("width", "0.8");
        innerbox2.setAttribute("height", "0.8");
        innerbox2.setAttribute("depth", "0.8");
        innerbox2.setAttribute("rotation", "0 15 0");
        innerbox2.setAttribute("static-body", "shape: box;");
        this.el.appendChild(innerbox2);


    }
})

AFRAME.registerComponent("obstacle-interactable", {
    schema: {
        price: { type: "number", default: 500 },
        height: {type: "number", default: 2},
        squareSide: {type: "number", default: 2},
        verb: {type: "string", default: "open"},
        objectName: {type: "string", default: "door"}
    },
    init: function () {
        this.timeTillObstacleBought = 60;
        this.isPlayerNearThisObstacle = false;
        this.debounce = 0;
        this.bought = false;
        this.canBeInteractedWith = true;
        this.textActive = false;
        console.log(`created interactable obstacle, priced at ${this.data.price}`);
        console.log(this.el.getAttribute("position"));
        
    },
    tick: function (time, timeDelta) {
      
        if (this.el.getAttribute("position").distanceTo(actualplayer.getPosition()) < this.data.squareSide+1 && Math.abs(this.el.getAttribute("position").y - actualplayer.getPosition().y) < this.data.height) {
            if (!this.isPlayerNearThisObstacle) {
                
                if (!this.bought) { // if player is near window and its not full
                    this.isPlayerNearThisObstacle = true;
                    this.textActive = true;
                    console.log("player is near this unbought obstacle for the first time")
                updateBoardText(true, `Hold F to ${this.data.verb} the ${this.data.objectName}. (Cost: ${this.data.price}).`);
                } 
                
                
             
            
            
            

        } 
        if (interactkey) { // f key pressed, attempt to board. if 
                // data
                if (!this.bought) { // this is not bought, 
                console.log(this.timeTillObstacleBought)
                

                    if (this.timeTillObstacleBought <= 0) { // and if our holding debounce is done
                        //we can buy obstacle
                        this.timeTillObstacleBought = 0;
                        console.log("door bought!")
                        this.bought = true;
                        console.log(this.el.firstElementChild)
                        
                    this.el.firstElementChild?.remove();
                        updateBoardText(false)
                        actualplayer.points -= this.data.price;
                        updatePointsText();

                    } else {
                        if (actualplayer.getPoints() >= this.data.price) {
                            this.timeTillObstacleBought -= timeDelta/16;
                        } else {
                            //function for if player has no money
                        }
                    }
                }   
            }
            
    } else { // player is not near this window
            if (this.textActive) {
                this.isPlayerNearThisObstacle = false;
                this.textActive = false;
                this.timeTillObstacleBought = 60;
                updateBoardText()
            }
        }

    }
})

AFRAME.registerComponent("couch", {
    init: function () {
    /*<a-box dynamic-body  wireframe="true" width="4" height="1.5" depth="1.25" position="6 1 28">
       <a-box color="#2c2626" position="-1 -0.4 0.125" width="0.95" height="0.5" depth="1"></a-box>
       <a-box color="#3c3636" position="-1 -0.1 0.125" width="0.95" height="0.2" depth="0.9"></a-box>
       <a-box color="#2c2626" position="0 -0.4 0.125" width="0.95" height="0.5" depth="1"></a-box>
       <a-box color="#3c3636" position="0 -0.1 0.125" width="0.95" height="0.2" depth="0.9"></a-box>
       <a-box color="#2c2626" position="1 -0.4 0.125" width="0.95" height="0.5" depth="1"></a-box>
       <a-box color="#3c3636" position="1 -0.1 0.125" width="0.95" height="0.2" depth="0.9"></a-box>

       <a-box color="#3c3636" position="1.75 -0.125 0.125" width="0.5" height="1.25" depth="1"></a-box>
       <a-box color="#3c3636" position="-1.75 -0.125 0.125" width="0.5" height="1.25" depth="1"></a-box>
       <a-box color="#3c3636" position="0 0 -0.375" width="4" height="1.5" depth="0.5"></a-box>
      </a-box>*/

        this.el.setAttribute("height", 3);
        this.el.setAttribute("width", 3);
        this.el.setAttribute("depth", 3);
        let couchArmRestLeft = document.createElement("a-box"); // <a-box color="#3c3636" position="1.75 -0.125 0.125" width="0.5" height="1.25" depth="1"></a-box>
        couchArmRestLeft.setAttribute("color", "#3c3636");
        couchArmRestLeft.setAttribute("position", `-1.75 -0.125 0.125`);
        couchArmRestLeft.setAttribute("width", "0.5");
        couchArmRestLeft.setAttribute("height", "1.25");
        couchArmRestLeft.setAttribute("depth", "1");
        this.el.appendChild(couchArmRestLeft);

        let couchArmRestRight = document.createElement("a-box"); // <a-box color="#3c3636" position="1.75 -0.125 0.125" width="0.5" height="1.25" depth="1"></a-box>
        couchArmRestRight.setAttribute("color", "#3c3636");
        couchArmRestRight.setAttribute("position", `1.75 -0.125 0.125`);
        couchArmRestRight.setAttribute("width", "0.5");
        couchArmRestRight.setAttribute("height", "1.25");
        couchArmRestRight.setAttribute("depth", "1");
        this.el.appendChild(couchArmRestRight);

        let couchBack = document.createElement("a-box"); // <a-box color="#3c3636" position="0 0 -0.375" width="4" height="1.5" depth="0.5"></a-box>
        couchBack.setAttribute("color", "#3c3636");
        couchBack.setAttribute("position", `0 0 -0.375`);
        couchBack.setAttribute("width", "4");
        couchBack.setAttribute("height", "1.5");
        couchBack.setAttribute("depth", "0.5");
        this.el.appendChild(couchBack);

        

        for (let i = -1; i <= 1; i++) {


            let couchpart = document.createElement("a-box"); //        <a-box color="#2c2626" position="-1 -0.4 0.125" width="0.95" height="0.5" depth="1"></a-box>
            
            couchpart.setAttribute("color", "#2c2626");
            couchpart.setAttribute("position", `${i} ${-0.4} ${0.125}`);
            couchpart.setAttribute("width", "0.95");
            couchpart.setAttribute("height", "0.5");
            couchpart.setAttribute("depth", "1");
            this.el.appendChild(couchpart);

            let couchcushion = document.createElement("a-box"); //        <a-box color="#3c3636" position="-1 -0.1 0.125" width="0.95" height="0.2" depth="0.9"></a-box>
            couchcushion.setAttribute("color", "#3c3636");
            couchcushion.setAttribute("position", `${i} ${-0.1} ${0.125}`);
            couchcushion.setAttribute("width", "0.95");
            couchcushion.setAttribute("height", "0.2");
            couchcushion.setAttribute("depth", "0.9");
            this.el.appendChild(couchcushion);
        }

        


    }
});

function newBoardElement(data) {
    let board = document.createElement("a-box");
    board.setAttribute("position", `${data.position.x} ${data.position.y + 2 + (Math.random()-0.5)*1.5} ${data.position.z + 0.5}`);
    board.setAttribute("rotation", `${data.rotation.x} ${data.rotation.y} ${data.rotation.z + (Math.random() - 0.5) * 20}`);
    board.setAttribute("width", data.width - 1 + 0.5);
    board.setAttribute("height", 0.3);
    board.setAttribute("depth", 0.1);
    board.setAttribute("color", "#895129");
    board.setAttribute("static-body", "shape: box;")
    return board;
}

let interactkey = false;
let camera = document.querySelector("#firstfloor")
document.addEventListener("keydown", function (event) {
    if (event.key === "1") {
        let oldposition = camera.getAttribute("position")
        camera.setAttribute("position", `${oldposition.x} ${1.6} ${oldposition.z}`)
    } else if (event.key === "2") {
        let oldposition = camera.getAttribute("position")
        camera.setAttribute("position", `${oldposition.x} ${5.6} ${oldposition.z}`)
    
    } else if (event.key === "f" || event.key === "F") {
        interactkey = true;
    } 
});

document.addEventListener("keyup", function (event) {
    if (event.key === "f" || event.key === "F") {
        interactkey = false;
    }
});




function updateBoardText(interactableOverride = false, overrideText = "") {
    if (interactableOverride == true) {
        board_window_text.setAttribute("value", overrideText);
    } else
    if (windowsNearPlayer > 0) {
        board_window_text.setAttribute("value", `Press F to board the window.`);
    } else {
        board_window_text.setAttribute("value", ``);
    }
}

function updatePointsText() {
    let points_text = document.getElementById("points");
    points_text.setAttribute("value", `${actualplayer.getPoints()}`);
    
}

function updateHud() {
    player_pos_text.setAttribute("value",
        `Position: x:${actualplayer.getPosition().x.toFixed(2)} y:${actualplayer.getPosition().y.toFixed(2)} z:${actualplayer.getPosition().z.toFixed(2)}
        velocity: ${actualplayer.getVelocity().x.toFixed(2)}, ${actualplayer.getVelocity().y.toFixed(2)}, ${actualplayer.getVelocity().z.toFixed(2)}
        rotation: ${playerCamera.getAttribute("rotation").x.toFixed(2)}, ${playerCamera.getAttribute("rotation").y.toFixed(2)}, ${playerCamera.getAttribute("rotation").z.toFixed(2)}
        windowsnearplayer: ${windowsNearPlayer}
        Proning: ${actualplayer.proning}, Sprinting: ${actualplayer.sprinting}, Diving: ${actualplayer.diving}, Sliding: ${actualplayer.sliding} Grounded: ${actualplayer.grounded}
        `
        /*    this.grounded = false;
    this.proning = false;
    this.sprinting = false;
    this.diving = false;
    this.sliding = false; */
      
    );
    requestAnimationFrame(updateHud);
}
function loop() {
        actualplayer.update();
        requestAnimationFrame(loop);
    }

let camerarig = document.querySelector("#cameraRig")
let playerCamera = document.getElementById("firstfloor");
//let playerPosition = player.getAttribute("position");
let scene = document.querySelector("a-scene");
let activeCamera = "player";
let actualplayer;
let playerPosition = {x: 0, y: 0, z: 0};

let player_pos_text = document.getElementById("playerpos");
let board_window_text = document.getElementById("boardwindow");
let windowsNearPlayer = 0;
document.addEventListener("DOMContentLoaded", function () {

scene = document.querySelector("a-scene")
    //tiles(-15, -1, -13, 10); // Main Room -- front

const mainRoomFront = new Tile(-15, -1, -13, 10); // Main Room -- front
const mainRoomMiddle = new Tile(-14, -1, 10, 13); // Main Room -- middle
const mainRoomBack = new Tile(-15, -1, 13, 18); // Main Room -- back
const hallway = new Tile(-15, 16, -25, -13); // Hallway
const hallwayStair = new Tile(-15, -2, -30, -25); // hallway --

//second floor

const secondFloorFront = new Tile(-15, -1, -13, 0, 4); //second floor front
const secondfloorcurve1 = new Tile(-15, -8, 0, 1, 4);  // curve
const secondfloorcurve2 = new Tile(-15, -9, 1, 2, 4);
const secondfloorcurve3 = new Tile(-15, -10, 2, 3, 4);
const secondfloorcurve4 = new Tile(-15, -11, 3, 7, 4);

const secondfloorstairsleft = new Tile(-15, -12, -30, -25, 4); // hallway stairs left
const secondfloorstairsright = new Tile(-5, -2, -30, -25, 4);
const secondfloorhallway = new Tile(-15, 16, -25, -13, 4); //hallway
/*
ceilingTile(-15, -1, 8, 10, 4) //first floor - top - hole
ceilingTile(-15, -13, 10, 16, 4) //first floor - left - hole
ceilingTile(-3, -1, 10, 16, 4) //first floor - left - hole
ceilingTile(-15, -1, 16, 18, 4) //first floor - right hole
*/
const firstfloorceilingholetop = new Tile(-15, -1, 8, 10, 4, false) //first floor - top - hole
const firstfloorceilingholeleft = new Tile(-15, -13, 10, 16, 4, false) //first floor - left - hole
const firstfloorceilingholeright = new Tile(-3, -1, 10, 16, 4, false) //first floor - right - hole
const firstfloorceilingholeright2 = new Tile(-15, -1, 16, 18, 4, false) //first floor - right - hole
/*
ceilingTile(-15, -1, -13, 7, 8) //second floor
ceilingTile(-15, -2, -30, -25, 8)
ceilingTile(-15, 16, -25, -13, 8); //hallway
*/
const secondfloorceiling = new Tile(-15, -1, -13, 7, 8, false) //second floor
const secondfloorceilingstairs = new Tile(-15, -2, -30, -25, 8, false)
const secondfloorceilinghallway2 = new Tile(-15, 16, -25, -13, 8, false); //hallway

actualplayer = new Player("#firstfloor", "player", {x: -8, y: 1.6, z: -10});

//actualplayer = new Player("#firstfloor", "player", {x: 5, y: 1.6, z: 30});
playerPosition = actualplayer.getPosition();

console.log(actualplayer.driver)
updateHud();
updatePointsText()
loop();

}
)