import {world, system, DimensionTypes, ItemStack} from '@minecraft/server';
import * as nm from 'NaMath';

// This holds more random functions that interact more directly with MC world
// Not really just mathy stuff like the other is

//LIST OF FEATURES:
function fake5543() {
    //Particle spawner 
    spawn_particles(type, location, range, number)
    
    //Blocks in Area Counter
    blocks_count(start, end, type=undefined, dimension=undefined)
    blocks_fill(start, end, type=undefined, dimension=undefined)


    //Entity Flinger
    fling_entity(entity, direction, ifTowards, power_xz, power_y)

    //Rotation Sayer
    rot_say_tick()

    //Dprops loader, saver, and clearer
    load_dp(entity, namespace)
    save_dp(entity, namespace)
    clear_dp(entity, namespace)

    //get all / clear all (ents/players/dims)
    get_all(data)
    clear_all(data)

    //item manager object
    let test = new inventory_manager(player)
    test.all_items()
    test.item_count(item_type)
    test.item_clear(item_type, count = -1)
    test.item_give(item, count)
    test.item_set(slot, item, count)
    test.item_get(slot)
    setup_itemstack(item, count)


}



export function objpr(obj) {
    world.sendMessage(`${JSON.stringify(obj)}`);
}
export function numpr(num) {
    world.sendMessage(`${num.toString()}`);
}



// == Particle Spawner == \\

export function spawn_particles(type, location, range, number) {
    /* This will summon a random number of particles in a certain circular range

    Argument:
     - type: (1) string of a single particle (2) object that has [particle]:[frequency] setup. frequency must be a decimal and the sum must <= 1.
     - location: xyz object that marks the center point
     - range: how far it can go from center
     - number: number of particles to spawn

    Returns:
     - Summons the 'number' of particle 'type' in 'range' around 'location'
    */
    
    //reads through the object and gets 2 lists (1) all particle types (2) amount of the particle
    let particles = [];
    let rates = [];
    
    if(typeof type == "string") { //just one type 
        particles.push(type);
        rates.push(1.0);
   
    } else {
        particles = Object.keys(type);        
        for(let i=0; i<particles.length; i++) {
            let particle = particles[i];
            let rate = type[particle];

            //check if data is good
            if(typeof particle != "string") {
                throw new Error("The parameters of the type object should be strings");
            } if(typeof rate != "number") {
                throw new Error("The values of the type object should be numbers");
            } if (rate > 1) {
                throw new Error("The values of the type object should be less then 1");
            }
            
            //add data to lists
            if(rates.length > 0) {
                rate = rate + rates.at(-1);
            }
            rates.push(rate);
        }
    }

    //Spawn Particles
    let dim = world.getDimension("overworld");
    for(let i = 0; i<number; i++) {

        //find random x/z spot in 10 block
        let rotation = {x:0,y:0};
        rotation.x = (Math.random()*360) - 180;
        rotation.y = (Math.random()*360) - 180;

        range = (2 * range * Math.random()) - range;
        let location_init = nm.abs_cart_from_polar_3D(rotation, location, range);
        let rand = Math.random();

        //Pick a random particle and spawn it
        for(let j=0; j<particles.length; j++) {
            let particle = particles[j];
            let rate = rates[j];

            if(rand<=rate) {
                try {dim.spawnParticle(particle, location_init);} catch {}
                break;
            }
        }
    }
}

// == Particle Spawner == \\






// == Blocks in Area Counter == \\

export function blocks_count(start, end, type=undefined, dimension=undefined) {
    /* Will go from start to end, and return a string of each none air block.

    Arguments:
     - start: start coordiantes (xyz object). Includes
     - end: end coordiantes (xyz object). Includes
     - type: what block types will be counted 
     - dimension: where blocks are being placed

    Returns:
     - list of block objects
    */

    //determine if xyz inc/dec b/w start and end
    let inc = {};
    let coords = ["x","y","z"];

    for(let i=0; i<coords.length; i++) {
        let coord = coords[i];
        
        if(end[coord]-start[coord] >= 0) {
            inc[coord] = 1;
        } else {
            inc[coord] = -1;
        }
    }

    //start counting
    if(dimension==undefined) {
        dimension = world.getDimension("overworld");
    }
    
    let blocks = [];
    
    for(let x=start.x; x<=end.x; x=x+inc.x) {
        for(let y=start.y; y<=end.y; y=y+inc.y) {
            for(let z=start.z; z<=end.z; z=z+inc.z) {
                let block = dimension.getBlock({x:x,y:y,z:z})

                if(type==undefined) {
                    if(!block.isAir) {
                        blocks.push(block);
                    }
                } else if(typeof type == "string"){
                    if(block.typeId == type) {
                        blocks.push(block); 
                    }
                } else {
                    if(type.includes(block.typeId)) {
                        blocks.push(block); 
                    }   
                }
            }
        }
    }
    return blocks;
}



export function blocks_fill(start, end, type=undefined, dimension=undefined) {
    /* Will go from start to end, and fill everything with block type
    If undefined, it will replace with air

    Arguments:
     - start: start coordiantes (xyz object). Includes
     - end: end coordiantes (xyz object). Includes
     - type: block type placed. undefined=air
     - dimension: where blocks are being placed
    */

    //determine if xyz inc/dec b/w start and end
    let inc = {};
    let coords = ["x","y","z"];

    for(let i=0; i<coords.length; i++) {
        let coord = coords[i];
        
        if(end[coord]-start[coord] >= 0) {
            inc[coord] = 1;
        } else {
            inc[coord] = -1;
        }
    }

    //start counting
    if(dimension==undefined) {
        dimension = world.getDimension("overworld");
    } 
    
    let blocks = [];

    if(type==undefined) {
        type="minecraft:air"
    }
    
    for(let x=start.x; x<=end.x; x=x+inc.x) {
        for(let y=start.y; y<=end.y; y=y+inc.y) {
            for(let z=start.z; z<=end.z; z=z+inc.z) {
                dimension.setBlockType({x:x,y:y,z:z}, type);
            }
        }
    }
    return blocks;
}

// == Blocks in Area Counter == \\







// == ENTITY FLINGER == \\

export function fling_entity(entity, direction, ifTowards, power_xz, power_y) {
    /* Will fling the entity in the opposite direction / direction of direction coords

    Arguments:
     - entity: entity being flung
     - direction: the direction entity is being flung
     - ifTowards: if entity is being flung towards or away from direction coords
     - power_xz: power in plane dimension
     - power_y: power in up dimension

    Returns:
     - Flings entity
    */

    let location = entity.location;
    let disp = {};

    if(ifTowards) {
        disp = nm.disp_cart_points_2D(location, direction, true);
    } else {
        disp = nm.disp_cart_points_2D(direction, location, true);
    }

    entity.applyKnockback(disp.x, disp.z, power_xz, power_y);
}

// == ENTITY FLINGER == \\







// == ROTATION SAYER == \\

export function rot_say_tick() {
    let dim = world.getDimension("overworld");
    let players = dim.getPlayers({"tags":["get_rot"]});

    for(let i=0; i<players.length; i++) {
        let player = players[i];

        let rot = player.getRotation()
        objpr(rot);

    }
}

// == ROTATION SAYER == \\







// == Dprops Saver == \\

function list_load(prop_name, prop_data, data) {
    let list_data = prop_name.split("."); //splits into a list based on '.'
    let list_name = list_data[1];

    if (typeof data[list_name] === "undefined") { //List has not yet been created, then creates it
        data[list_name] = []; //Out here to make sure that even if the list has nothing in it, it is created.
    }
    
    if (list_data.length > 2) { //This means it is an index
        let list_index = list_data[2]
        
        let extend_num = list_index - data[list_name].length - 1;
        if ( extend_num > 0 ) { //If list is not long enough, extend
            for (let j = 0; j < extend_num; j++) {
                data[list_name].push(0);
            }
        }

        //Finally sets the list to the data
        data[list_name][list_index] = prop_data;


    } else {} //This means it is the definer. Does nothing here.
    
    return data;
}




export function load_dp(entity, namespace) {
    /*Loads in dynamic properties data into easy to use data

    Arguments
     - Entity: entity (or world) that has the dprops
     - namespace: namespace of the behavior pack + entity (if it is an entity)

    Returns
     - data: an object that holds all the dprops and its values
    */

    let data = {}
    
    //Get each dynamic property
    let prop_name_list = entity.getDynamicPropertyIds();


    //Get data stored in each dprop
    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];
        let prop_data = entity.getDynamicProperty(prop_name);

        if(prop_name.startsWith(namespace)) {
            prop_name = prop_name.replace(namespace, '');
            
            if (prop_name.startsWith("l.")) { //list
                data = list_load(prop_name, prop_data, data)

            } else { //normal data type
                data[prop_name] = prop_data;
            }
        }
        
    }
    return data
}





export function save_dp(entity, namespace, data) {
    /* Takes in data, and save it as a dynamic properties of entity / world

    data: an object with all data you want to be stored inside. Can work with:
     - Set properties to (1) ints (2) strings (3) floats (4) lists

    */
    
    //Clears data
    clear_dp(entity, namespace);
    
    //Reads through data and gets each property, and what is stored in it
    let prop_name_list = []
    let prop_data_list = []
    
    for (var data_subunit in data) {
        if (Object.prototype.hasOwnProperty.call(data, data_subunit)) {
            prop_name_list.push(data_subunit);
            prop_data_list.push(data[data_subunit]);
        }
    }   
    
    //set data
    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];
        let prop_data = prop_data_list[i];

        if (Array.isArray(prop_data)) { //If it is a list
            //Create the list "name" Setup: l.[name] = [length]. Means empty lists are possible.
            entity.setDynamicProperty(`${namespace}l.${prop_name}`,`${prop_data.length}`);           
            
            //For each data make an entry Setup: l.[name].[index] = [value]
            for (let j = 0; j < prop_data.length; j++) {
                entity.setDynamicProperty(`${namespace}l.${prop_name}.${j}`,prop_data[j]);
            }
        } else { //If normal data type
            entity.setDynamicProperty(`${namespace}${prop_name}`, prop_data);
        }
    }
}


function clear_dp(entity, namespace) {
    /* Clears all dprops saved in entity / world
    */
    
    let prop_name_list = entity.getDynamicPropertyIds();

    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];

        if(prop_name.startsWith(namespace)) {
            entity.setDynamicProperty(prop_name, undefined);
        }
    }

}

// == Dprops Saver == \\








// == Get all entities / players / dims == \\

export function get_all(data) {
    /* Will create a list of entities / players / dims in data

    Arguments:
     - data

    Returns:
     - data with .dims, .players, .entities
    */
    
    //dims
    let dim_types = DimensionTypes.getAll();
    let dims = [];
    for(let i=0;i<dim_types.length;i++) {
        let td = world.getDimension(dim_types[i].typeId);
        dims.push(td);
    }
    data["dims"] = dims;

    //players
    let players = world.getAllPlayers();
    data["players"] = players;

    //entities
    let entities = [];
    for(let i=0;i<dims.length;i++) {
        let dim = dims[i];
        let dim_ents = dim.getEntities();
        entities = entities.concat(dim_ents);
    }
    data["entities"] = entities;
    
    return data;
}

export function clear_all(data) {
    delete data.dims;
    delete data.players;
    delete data.entities;

    return data;
}

// == Get all entities / players / dims == \\






// == Item Manager Object == \\


export class inventory_manager {

    constructor(player) {
        /* Creates inventory manager object that allows you to interact easily with
        items in player inventory

        Arguments:
         - player: player you want to interact with

        Returns:
        - inventory manager object (ex: let inv_man = new inventory_manager(player))
        */
        this.inv_comp = player.getComponent("minecraft:inventory");
        this.equip_comp = player.getComponent("minecraft:equippable");
        this.inventory = this.inv_comp.container;
        this.player = player;
    }


    all_items() {
        /* Returns list of every item in inventory (include armor, offhand, mainhand)

        Returns:
        - list of everything. Index refers to when in inventory (look at inv.png).
        This gives 'InventorySlot' object, so to get actual item still need to do .getItem().
        Gives null if there is no item
        */
        let all_items = [];
        
        for(let i=0; i<36; i++) {
            let item = this.inventory.getSlot(i);
            
            let test = item.getItem();
            if(test == undefined) {
                all_items.push(null);
            } else {
                all_items.push(item);
            }
        }

        let equip_list = ["Offhand","Feet","Legs","Chest","Head","Mainhand"]
        for(let i=0;i<equip_list.length;i++) {
            let item = this.equip_comp.getEquipmentSlot(equip_list[i]);
            let test = item.getItem();
            if(test == undefined) {
                all_items.push(null);
            } else {
                all_items.push(item);
            }
        }


        return all_items;
    }


    item_count(item_type) {
        /* Returns list of every item in inventory (include armor, offhand, mainhand)

        Returns:
        - list of everything. Index refers to when in inventory (look at inv.png).
        This gives 'InventorySlot' object, so to get actual item still need to do .getItem().
        Gives null if there is no item
        */        
        let items = this.all_items();
        let count = 0;
        for(let i=0; i<(items.length-1); i++) {
            let item = items[i].getItem();
            if(item != undefined) {
                let item_id = items[i].typeId;

                if(item_id == item_type) {
                    count = count + 1;
                }
            }
        }
        return count;
    }


    item_clear(item_type, count = -1) {
        /* clears a certain number of items of a certain type.
        
        Arguments:
         - item type: string of item ID. What will be cleared
         - count: how much will be cleared. -1 means all
        
        Returns:
        - number of items cleared
        */
    

        //Gets list of all slots
        let item_list = this.all_items();

        //go through and find items of the correct type
        let clear_count = 0;

        for(let i=0; i<(item_list.length-1); i++) {
            let item = item_list[i];

            if(item != null) { //Is item
                if(item.typeId == item_type) { //Is right item
                    if(item.amount <= (count - clear_count) || count == -1) { //If there is less of this item then full clear amount
                        clear_count = clear_count + item.amount;
                        this.item_set(i, undefined);
                    } else {
                        let ri = item.getItem()
                        ri.amount = ri.amount - (count - clear_count);
                        this.item_set(i, ri);
                        clear_count = count;
                    }

                    if(clear_count == count) {
                        break;
                    }
                }
            }
        }
        return clear_count;
    }


    item_give(item, count) {
        /* gives an item. Can either be basic item + count. or just item obj.
        
        Arguments:
         - item: string of item ID. What will be cleared OR item object
         - count: amount of item given. Irrelevent if item object given
        */
        

        let itst = {};
        
        if(typeof item == "object" || item == undefined) {
            itst = item;
        } else {
            itst = setup_itemstack(item, count)
        }
        
        let retit = this.inventory.addItem(itst);
        
        if(retit != undefined) {
            let dim = this.player.dimension;
            dim.spawnItem(retit, this.player.location);
        }

    }


    item_set(slot, item, count) {
        /* sets an item to a specific slot. Can either be basic item + count. or just item obj.
        
        Arguments:
         - slot: where item will be placed. Look at inv.png
         - item: string of item ID. What will be cleared OR item object
         - count: amount of item given. Irrelevent if item object given

        Returns:
         - Item object that is placed
        */

        let itst = {};
        
        if(typeof item == "object" || item == undefined) {
            itst = item;
        } else {
            itst = setup_itemstack(item, count)
        }
        
        if(slot>=0 && slot <36) {
            this.inventory.setItem(slot, itst);
        } else if(slot==36) {
            this.equip_comp.setEquipment("Offhand",itst)
        } else if(slot==37) {
            this.equip_comp.setEquipment("Feet",itst)
        } else if(slot==38) {
            this.equip_comp.setEquipment("Legs",itst)
        } else if(slot==39) {
            this.equip_comp.setEquipment("Chest",itst)
        } else if(slot==40) {
            this.equip_comp.setEquipment("Head",itst)
        } else if(slot==41) {
            this.equip_comp.setEquipment("Mainhand",itst)
        }

        return itst;
    }



    item_get(slot) {
        /* Returns item object at the slot. undefined if nothing there.
        
        Arguments:
         - slot: where item will be placed. Look at inv.png

        Returns:
         - Item object at that location. Undefined if nothing
        */

        let item = {}
        if(slot>=0 && slot <36) {
            item = this.inventory.getSlot(slot);   
        } else if(slot==36) {
            item = this.equip_comp.getEquipment("Offhand")
        } else if(slot==37) {
            item = this.equip_comp.setEquipment("Feet")
        } else if(slot==38) {
            item = this.equip_comp.setEquipment("Legs")
        } else if(slot==39) {
            item = this.equip_comp.setEquipment("Chest")
        } else if(slot==40) {
            item = this.equip_comp.setEquipment("Head")
        } else if(slot==41) {
            item = this.equip_comp.setEquipment("Mainhand")
        }

        let fi = item.getItem();
        if(fi == undefined) {
            return undefined
        } else {
            return item;
        }
    }
};


export function setup_itemstack(item, count) {
    //Will take in an item type and count and create itemstack class
    
    let itst = new ItemStack(item, count);
    return itst;
}


// == Item Manager Object == \\








export function test() {
    
    
    
    
    
    /*let dim = world.getDimension("overworld");
    let players = dim.getPlayers()

    for(let i=0; i<players.length; i++) {
        let player = players[i];

        let edat = load_dp(world,"test");

        edat["test"] = 1;
        edat["theList"] = [1];

        let dprops = world.getDynamicPropertyIds();

        save_dp(world, "test", edat)
    }*/

    
    
    //rot_say_tick()
    
    
    /*let dim = world.getDimension("overworld");
    let players = dim.getEntities({"type":"minecraft:sheep"});

    for(let i=0; i<players.length; i++) {
        let player = players[i];
        fling_entity(player, {x:16, y:-57, z:-7}, true, 1, 0.1);
    }*/

    
    /*for(let i=0; i<players.length; i++) {
        let player = players[i];
        
        spawn_particles({"minecraft:snowflake_particle":0.1,"minecraft:falling_dust_gravel_particle":0.7}, player.location, 2, 1);
    }*/


    /*let blocks = block_counter({x:14,y:-60,z:25},{x:19,y:-58,z:29});
    for(let i=0; i<blocks.length; i++) {
        blocks[i].setType("minecraft:gold_block");
    }
    objpr(blocks);*/
}




