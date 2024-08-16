import {world, system} from '@minecraft/server';

//This holds a lot of math stuff that I use frequently
//Most related to going between polar and cartesian coordinates (in MC, so its weird ofc)


// == DISTANCE BETWEEN TWO POINTS == \\

export function disp_points_3D(vector1, vector2) {
    /* Put in two 3D points (object with x,y,z), and
    it finds the distance (straight line) between them

    Argument:
     - vector1: object with x,y,z coords. Start coords.
     - vector2: object with x,y,z coords. Final coords.

    Returns:
     - distance
    */
    
    let x = vector2.x - vector1.x;
    let y = vector2.y - vector1.y;
    let z = vector2.z - vector1.z;

    let distance = Math.sqrt(x**2 + y**2 + z**2)

    return distance
}





export function disp_cart_points_3D(vector1, vector2, ifNormal) {
    /* Put in two 3D points (object with x,y,z) and finds
    the cartesian displacement (displacement of each coordinate: x,y,z)

    Argument:
     - vector1: object with x,y,z coords. Start coords.
     - vector2: object with x,y,z coords. Final coords.
     - ifNormal: whether the hypotenuse is set to 1 (adjusting x,y,z accordingly)

    Returns:
     - object with delta x,y,z 
    */

    let x = vector2.x - vector1.x;
    let y = vector2.y - vector1.y;
    let z = vector2.z - vector1.z;

    if(ifNormal) {
        let distance = Math.sqrt(x**2 + y**2 + z**2)
        x = x / distance;
        y = y / distance;
        z = z / distance;
    }

    return {x:x, y:y, z:z};
}






export function disp_cart_points_2D(vector1, vector2, ifNormal) {
    /* Put in two 3D points (object with x,y,z) and finds
    the cartesian displacement (displacement of each coordinate: x,y,z)

    Argument:
     - vector1: object with x,y,z coords. Start coords.
     - vector2: object with x,y,z coords. Final coords.
     - ifNormal: whether the hypotenuse is set to 1 (adjusting x,y,z accordingly)

    Returns:
     - object with delta x,y,z 
    */

    let x = vector2.x - vector1.x;
    let z = vector2.z - vector1.z;

    if(ifNormal) {
        let distance = Math.sqrt(x**2 + z**2)
        x = x / distance;
        z = z / distance;
    }

    return {x:x, z:z};
}



// == DISTANCE BETWEEN TWO POINTS == \\









/* == POLAR TO CARTESIAN == */

export function delta_cart_from_polar_3D(rotation, hypotenuse) {
    /* This will determine the change in cartesian coordinates that would
    come from going out straight (distance = hypotenuse) in the direction of rotation

    Argument:
     - rotation: rotation object with x and y component
     - hypotenuse: straight line distance

    Returns:
     - Object with x,y,z property that refer to each coords delta
    */

    //Get rotation in degreees
    let rot_x = -rotation.x;
    rot_x = (rot_x / 180) * Math.PI;

    //Find the deltaY and deltaXZ hypotenuse
    let y_coord = Math.sin(rot_x) * hypotenuse;
    let xz_hyp = Math.cos(rot_x) * hypotenuse;

    //Find deltaX and Z
    let deltaXZ = delta_cart_from_polar_2D(rotation, xz_hyp);
    let x_coord = deltaXZ.x;
    let z_coord = deltaXZ.z;

    return {x:x_coord, y:y_coord, z:z_coord};
}





export function delta_cart_from_polar_2D(rotation, hypotenuse) {
    /* This will determine the change in cartesian coordinates that would
    come from going out straight (distance = hypotenuse) in direction of rotation
    
    NOTE: pretends Y does not exist. So will always be parallel with ground

    Argument:
     - rotation: rotation object with x and y component
     - hypotenuse: straight line distance

    Returns:
     - Object with x,z properties that refer to each coords delta
    */

    //Get rotation (in degrees)
    let rot_y = rotation.y;
    rot_y = (rot_y / 180) * Math.PI;

    let z_coord = Math.cos(rot_y) * hypotenuse;
    let x_coord = Math.sin(rot_y) * hypotenuse;

    return {z:z_coord, x:x_coord};
}





export function abs_cart_from_polar_2D(rotation, location, hypotenuse) {
    /*This will find the cartesian coordinates that come from
    going straight (distance = hypotnenuse) based on rotation.
    In essence equals `tp ^ ^hypotenuse ^`

    Argument:
     - rotation: rotation object with x and y component
     - location: start location
     - hypotenuse: straight line distance

    Returns:
     - Object with x,y,z properties that refer to new location (y = initial)
    */

    //get the delta
    let delta = delta_cart_from_polar_2D(rotation, hypotenuse);

    //create new location
    location.x = location.x + delta.x;
    location.z = location.z + delta.z;

    return location;
    }





export function abs_cart_from_polar_3D(rotation, location, hypotenuse) {
    /*This will find the cartesian coordinates that come from
    going straight (distance = hypotnenuse) based on rotation.
    In essence equals `tp ^ ^hypotenuse ^`

    Argument:
        - rotation: rotation object with x and y component
        - location: start location
        - hypotenuse: straight line distance

    Returns:
        - Object with x,y,z properties that refer to new location (y = initial)
    */

    //get the delta
    let delta = delta_cart_from_polar_3D(rotation, hypotenuse);

    //create new location
    location.x = location.x + delta.x;
    location.z = location.z + delta.z;
    location.y = location.y + delta.y;

    return location;
}





export function cart_from_polar_player(player, hypotenuse, is3D = true, isDelta = true, fromHead = false) {
    /*This will find the (delta or absolute) cartesian coordinates that come from
    going straight (distance = hypotnenuse) from a player.

    Argument:
        - player: entity object with rotation and location
        - hypotenuse: straight line distance
        - is3D: if you want returned value to include y (or y changes)
        - isDelta: if you want it to return just the change in
        - fromHead: if you want it to be from player head

    Returns:
        - Object with xz (y unless 2D and delta) component
    */
    
    let rotation = player.getRotation();
    let location = player.location;

    if(fromHead) {
        location.y = location.y + 1.5;
    }

    let op = {}

    if(is3D) {
        if(isDelta) {
            op = delta_cart_from_polar_3D(rotation, hypotenuse);
        } else {
            op = abs_cart_from_polar_3D(rotation, location, hypotenuse);   
        }
    } else {
        if(isDelta) {
            op = delta_cart_from_polar_2D(rotation, hypotenuse);
        } else {
            op = abs_cart_from_polar_2D(rotation, location, hypotenuse);   
        }   
    }

    return op;
}

/* == POLAR TO CARTESIAN == */















/* == CARTESIAN TO POLAR == */

export function cart_to_polar_2D(cart_delta) {
    /* Determine angle and distance from a change in
        x and z 

    Argument:
    - cart_delta: object with x and z. X and z = change
    in for those axis

    Returns:
    - object with y_rot (y rotation) and distance
    */

    //Get the deltas
    let x_delt = cart_delta.x;
    let z_delt = cart_delta.z;

    //Determine hypotenuse length
    let hypotenuse = Math.sqrt(x_delt**2 + z_delt**2);

    //Find angle (Z = X and X = Y for normal sin/cosine stuff)
    let side_angle = Math.asin(z_delt/hypotenuse);

    //take angle out of radians
    side_angle = Math.round((side_angle / Math.PI) * 180);

    //Adjust angle (MC starts at -90????)
    side_angle = side_angle - 90;
    
    //If Z vel is negative, then the angle should be positive
    if(x_delt < 0) {
        side_angle = -side_angle;
    }

    return {y_rot:side_angle, distance:hypotenuse};
}





export function cart_to_polar_3D(cart_delta) {
    /* Determine angle and distance from a change in
        x, z, and y

    Argument:
    - cart_delta: object with x and z. X and z = change
    in for those axis

    Returns:
    - object with y_rot, x_rot (y/x rotation) and distance
    */

    //Get y_rot and xz distance
    let y_info = cart_to_polar_2D(cart_delta);
    let y_rot = y_info.y_rot;

    //Get the deltas
    let x_delt = cart_delta.x;
    let y_delt = cart_delta.y;
    let z_delt = cart_delta.z;
    
    //find total hypotenuse
    let hypotenuse = Math.sqrt(x_delt**2 + z_delt**2 + y_delt**2);

    //Find angle (Z = X and X = Y for normal sin/cosine stuff)
    let up_angle = Math.asin(y_delt/hypotenuse);

    //take angle out of radians
    up_angle = Math.round((up_angle / Math.PI) * 180);
    

    return {y_rot:y_rot, x_rot:up_angle, distance:hypotenuse};
}


/* == CARTESIAN TO POLAR == */














/* == FIND WASD == */

export function distance_between_angles(angle1, angle2) {
    /* Will determine the distance between two angles (numbers)
    Will never be over 180 (meaning it will be the shorter distance)
    
    Argument:
     - Angle 1: start degree (number)
     - Angle 2: end degree (number)

    Returns:
     - displacement between the two angles in degrees
    */


    //Finds distance
    let distance = angle2 - angle1;
    
    //Makes sure it is the shortest distance
    if(distance>180) {
        distance = -(360 - distance);
    } else if(distance<-180) {
        distance = (360 + distance);
    }
    
    return distance
}





export function WASD_detection(player) {
    /* Will take in player head rotation and player movement
    and determine what buttons the player is clicking to cause it.

    WARNING: if some other force is acting on the player, this may be out of wack


    Argument:
     - Player: entity with rotation, and velocity

    Returns:
     - list of each button being pressed (Ex: ['W','A'])
    */

    //get data
    let rot_data = cart_to_polar_2D(cart_vel);
    let xz_velocity = rot_data.distance;
    let movement_rot_y = rot_data.rot_y;

    //Get head rotation
    let head_rotation = player.getRotation().y;

    //If velocity is too low, then cancel
    if(xz_velocity < 0.01) {
        return [];
    }



    //Get distance between the two
    let distance = distance_between_angles(head_rotation, movement_rot_y);

    //Based on distance determine WASD (W = 0, D = 90, S = -180/180, A = -90)
    let input = [];
    if(distance>=-55 && distance <=55) {
        input.push('W');
    }
    
    if(distance>=35 && distance <= 145) {
        input.push("D");
    }

    if((distance>=125 && distance <= 180) || (distance>=-180 && distance <= -125)) {
        input.push("S");
    } 

    if(distance>=-145 && distance <= -35) {
        input.push("A");
    }

    return input;
}

/* == FIND WASD == */