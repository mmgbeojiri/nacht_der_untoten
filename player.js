class Player{
  constructor(selector, name, initialPos) {
    this.name = name;
    //console.log(this.name)
    this.obj = document.querySelector(selector);

    //Walkspeed
    this.walkStrength = 0.5;
    this.sprintStrength = 0.83;
    this.crouchStrength = 0.29;
    this.proneStrength = 0.20;

    this.moveStrength = this.walkStrength;
    this.jumpStrength = 0.7;
    this.diveJumpStrength = 6;

    this.moving = false;
    this.jumping = false;

    //States
    this.grounded = false;
    this.proning = false;
    this.sprinting = false;
    this.diving = false;
    this.sliding = false;

    this.divingTheta = null;
    this.divingThetaDebounce = true;

    this.cameraHeight = 1;
    this.targetCameraHeight = 1;

    this.deaccelerationFactor = 0.9; // Number between 0 and 1, 1 is no friction and 0 is all friction
    this.deaccelerationFactorWhileSliding = 0.99 // Number > deaccelerationfactor
    this.currentDeaccelerationFactor = 0.9;

    this.slidingPushImpulse = 5

    this.slidingTimer = 0;


    this.restore = false;
    this.initialPos = initialPos;

    this.raycaster = new THREE.Raycaster();
    this.raycaster_direction = new THREE.Vector3(0, -1, 0);

    this.dx = 0;
    this.dy = 0;
    this.dz = 0;

    this.points = 1500;

    // this.dx = 0; this.dy = 0; this.dz = 0;
    this.pressed = [];

    this.driver = document.createElement("a-sphere");
    this.driver.setAttribute("color", "yellow");
    this.driver.setAttribute("opacity", 0.1);
    this.driver.setAttribute("dynamic-body", { mass: 1, angularDamping: 0.9 });
    this.driver.setAttribute("radius", 0.5);
    this.driver.setAttribute("position", initialPos);

    this.driver.object3D.position.x = this.obj.object3D.position.x;
    this.driver.object3D.position.y = this.obj.object3D.position.y;
    this.driver.object3D.position.z = this.obj.object3D.position.z;
    scene.append(this.driver);
    this.physicsReady = false;
    this.driver.addEventListener("body-loaded", () => {
      this.physicsReady = true;
    })

    let dolphinDiveDebounce = true;
    let slidingDebounce = true;


    window.addEventListener("keyup", (e) => {
      if (activeCamera == this.name) {
        if (e.key == "C") {
          dolphinDiveDebounce = true;
        }
        if (e.key == "Control") {
          slidingDebounce = true;
          this.sliding = false;
        }
        delete this.pressed[e.key.toLowerCase()];
        if (e.key == "ArrowUp" || e.key == "ArrowLeft" || e.key == "ArrowRight" || e.key == "ArrowDown" ||
          e.key == "w" || e.key == "a" || e.key == "s" || e.key == "d") {
          this.moving = false;
        }
      }
      //console.log(this.pressed)
    });

    window.addEventListener("keydown", (e) => {
      if (activeCamera == this.name) {
        this.pressed[e.key.toLowerCase()] = true;

        // Prone Logic - What happens when C is pressed AND must not be sprinting/diving
        if (this.pressed["c"] && !this.sprinting && !this.diving) { 
          this.proning = !this.proning; // Toggle proning state
        }

        // Dolphin Dive Logic - What happens when C is pressed and sprinting, transitions into diving
        if ((e.key == "C" || e.key == "c") && this.sprinting && !this.diving) {
          if (this.proning) { // if already proning, dont dive, just unprone
            this.proning = false; 
          } else if (this.sprinting && dolphinDiveDebounce) {
            console.log("dolphin dive")
            dolphinDiveDebounce = false;
            let impulse = new CANNON.Vec3(0, this.diveJumpStrength, 0); // jump in the dolphin dive


            this.driver.body.applyImpulse(impulse, new CANNON.Vec3(0, 0, 0));
            this.proning = true;
            this.diving = true;
          }
        }


        // Sliding Logic - What happens when Control is pressed for the first time, and shifting is held. Can not be diving/proning.
        if (e.key == "Control") {
          if (this.pressed["shift"] == true && !this.diving && !this.proning && this.isGrounded()) {
            if (slidingDebounce) {
              slidingDebounce = false;
              console.log("sliding? horizontal component equals", Math.sin(this.theta), "and vertical component equals", Math.cos(this.theta))
              // OmniMovement - BO7 feature that allows sliding in any direction
              if (this.pressed["s"] == true){
                this.dz += this.slidingPushImpulse //back
              } else if (this.pressed["a"] == true){
                this.dx -= this.slidingPushImpulse //left
              } else if (this.pressed["d"] == true){
                this.dx += this.slidingPushImpulse //right
              } else {

                this.dz -= this.slidingPushImpulse // code that pushes player forward
              }
              this.slidingTimer = 30;// how long is this.sliding and its deacceleration factor is true for
              this.sliding = true;
            }
          } else{
            slidingDebounce = false;
          }
        }
      }

    });


    //console.log(this.pressed)


    this.health = 100;
  }



  
  update(){
	  //console.log(this.driver.object3D.position.y)
	if(this.driver.object3D.position.y <= -10 || this.health <= 0){
		this.restore = true;
		this.resetPosition(this.initialPos);
		this.health = 100;
	}else{
    if (!this.physicsReady){return}
		this.processImpulses();

		this.obj.object3D.position.x = this.driver.object3D.position.x;
		this.obj.object3D.position.y = this.driver.object3D.position.y + this.cameraHeight;
		this.obj.object3D.position.z = this.driver.object3D.position.z;
		
    this.updateCameraHeight();
		
		if(!this.moving){
		  if(Math.abs(this.driver.body.velocity.x) > 0.01){

        this.driver.body.velocity.x = 0;
      } 
      if( Math.abs(this.driver.body.velocity.z) > 0.01 ){
			this.driver.body.velocity.z = 0;
		  }
		}
	}
	
	

  
  }

  updateCameraHeight() {
    if (this.proning) {
      this.targetCameraHeight = 0.2; // Proning height
    } else
    if (this.pressed["control"] ) {
      this.targetCameraHeight = 0.5; // Crouching height
    } else {

      this.targetCameraHeight = 1; // Standing height
    }
    this.cameraHeight += (this.targetCameraHeight - this.cameraHeight) / 3;
  }

  processImpulses(){
    let impulse = null;
    
    
    if(this.pressed[" "] && this.isGrounded()){
      //console.log("jumping")
    //if(this.pressed[" "]){
      impulse = new CANNON.Vec3(0, this.jumpStrength, 0);
      this.driver.body.applyImpulse(impulse, new CANNON.Vec3(0, 0, 0));
      this.jumping = true;
	  this.grounded = false;
    }

    if (this.slidingTimer > 0) {
      this.slidingTimer--;
    } else {
      this.sliding = false;
    }
	
  let dKey, aKey, wKey, sKey = 0;
  
  this.theta = this.obj.object3D.rotation.y;
  if (this.diving && this.divingTheta == null && this.divingThetaDebounce) {
    this.divingTheta = this.theta;
    this.divingThetaDebounce = false;
  }
  
  this.pressed["d"] ? dKey = 1 : dKey = 0;
  this.pressed["a"] ? aKey = 1 : aKey = 0;
  this.pressed["w"] ? wKey = 1 : wKey = 0;
  this.pressed["s"] ? sKey = 1 : sKey = 0;
  this.pressed["shift"] == true ? this.sprinting = true : this.sprinting = false;
  
  this.moveStrength = this.sprinting ? this.sprintStrength : this.walkStrength;
  if (this.pressed["control"]) {
    this.moveStrength = this.crouchStrength;
    
  }
   // Toggle proning state
    if (this.proning) {
      this.moveStrength = this.proneStrength;
    }
  
  

  let strafe = (dKey - aKey) * this.moveStrength;
  let forward = (sKey - wKey) * this.moveStrength;
  if (!this.dx == 0 || !this.dz == 0) {
    this.moving = true;
  }
  
  this.disagreement_x = this.dx; // Disagreements are the last velocity.
  this.disagreement_z = this.dz;

  if (!this.diving) {
  this.dx += strafe;
  this.dz += forward;
  impulse = new CANNON.Vec3((this.dx * Math.cos(this.theta)) + (this.dz * Math.sin(this.theta)), 0, (this.dz * Math.cos(this.theta)) - (this.dx * Math.sin(this.theta)));
} else {
  // diving, no dx/dz change
    impulse = new CANNON.Vec3((this.dx * Math.cos(this.divingTheta)) + (this.dz * Math.sin(this.divingTheta)), 0, (this.dz * Math.cos(this.divingTheta)) - (this.dx * Math.sin(this.divingTheta)));

}

  
// I had to comment this entire section outside due to "disagreements" not allowing movement with the sliding function, due to how they prohibit changing my this.dx directly. :(
/*


//disagreements occur when a player colides with a wall and bounces off.
// disagreements are when the simulated velocity is differenent than the theoratical velocity.
//how can i detect a collision using the differences from the simulated velocity and theoretical velocity if i set them equal to each other every frame?
this.simulated_velocity_x = impulse.x;

this.last_theoretical_velocity_x = this.driver.body.velocity.x

//console.log( this.simulated_velocity_x - this.last_theoretical_velocity_x)
if (Math.abs(this.simulated_velocity_x - this.last_theoretical_velocity_x) > 10) {
  console.log("ow")
  this.driver.body.velocity.x = 0
  impulse.x = 0;
}*/

this.driver.body.velocity.x = impulse.x;
this.driver.body.velocity.z = impulse.z;







  //console.log(`dx: ${this.dx.toFixed(2)}, dz: ${this.dz.toFixed(2)}, strafe: ${strafe}, forward: ${forward}, x_vel: ${this.dx * Math.cos(this.theta).toFixed(2)} grounded: ${this.isGrounded()}`);
  
  this.currentDeaccelerationFactor = this.deaccelerationFactor
  if (this.sliding) {
    this.currentDeaccelerationFactor = this.deaccelerationFactorWhileSliding;
  }
  if (!this.diving) {
    this.dx *= this.currentDeaccelerationFactor;
    this.dz *= this.currentDeaccelerationFactor;
  }


    if (Math.abs(this.driver.body.velocity.y) < 0.01) {
      this.jumping = false;
      
	  //console.log("landed");
    }
	/*if (Math.abs(this.driver.body.velocity.y) > 0.01) {
		this.grounded = false;
    
    }else{
		this.grounded = true;
    
	}*/

  if (this.isGrounded(this.diving) && (this.driver.body.velocity.y) < 0) {
    if (this.diving) {
        console.log("landed from dolphin dive")
        this.divingThetaDebounce = true;
        this.divingTheta = null
        this.diving = false;
      }
  }

	
  }

  getLowercaseKeyPressed(key) {
    if (this.pressed[key] || this.pressed[key.toLowerCase()]) {
      return true;
    }
    return false;
  }
  
  resetPosition(position){	  
	if(this.restore){
		//console.log("help");
		this.driver.body.velocity.x = 0;
		this.driver.body.velocity.y = 0;
        this.driver.body.velocity.z = 0;
        this.dx = 0;
        this.dz = 0;
        this.sprinting = false;
        this.diving = false;
        this.proning = false;
        this.divingThetaDebounce = true;
        this.divingTheta = null
		//this.driver.object3D.position.x = 0;
		//this.driver.object3D.position.y = 3;
		//this.driver.object3D.position.z = 0;
		this.driver.removeAttribute("dynamic-body");
		this.driver.setAttribute("position",position);
		this.driver.setAttribute("dynamic-body",{mass:1});
		this.restore = false;
	}
  }
  
  setPosition(x, y, z){
		this.driver.body.velocity.x = 0;
		this.driver.body.velocity.y = 0;
        this.driver.body.velocity.z = 0;
		this.driver.removeAttribute("dynamic-body");
		this.driver.setAttribute("position",{x:x, y:y, z:z});
		this.driver.setAttribute("dynamic-body",{mass:1});
  }

  getPosition(){
    return {x: this.driver.object3D.position.x, y: this.driver.object3D.position.y + this.cameraHeight, z: this.driver.object3D.position.z};
  }
  getVelocity(){
      if (this.driver.body && this.driver.body.velocity) {
        return this.driver.body.velocity;
      } else {
        return {x: 0, y: 0, z: 0};
      }
  }

  getPoints(){
    return this.points;
  }
  
  getFirstFarElement(array, threshold) { 
    // returns the first element's distance in array with distance more than threshold.
    // reason why this exists is because raycaster returns like 8 elements where element is this.raycaster.near and its weird
    for (let i = 0; i < array.length; i++) {
      if (array[i].distance > threshold) {
        return array[i];
      }
    }
    return threshold;
  }

  isGrounded(override = false) {
		let origin = this.driver.object3D.position.clone();
		this.raycaster.set(origin, this.raycaster_direction);
    this.raycaster.near = 0.5;

    //is the raycaster only returning the distance from the original position of the driver?
    //if so, that means that a dolphin dive from a higher height will end prematurely when the difference in height is 0 but still in the air
		let intersects = this.raycaster.intersectObject(scene.object3D, true);


		if (intersects.length > 0) {
      let nearestObject = this.getFirstFarElement(intersects, this.raycaster.near);
      let distance = nearestObject.distance;
			this.grounded = distance <= 0.7;
      if (override) {
        console.log("distance", distance, intersects,"origin", origin, "nearest object", nearestObject.point)
      if (this.grounded) {
        console.log("LANDED distance:", distance, intersects, this.driver.body.velocity);
      }
      }
      return distance <= 0.7;

		}
		return false;
	}

	


}