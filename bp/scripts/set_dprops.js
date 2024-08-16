import {world, system} from '@minecraft/server';


export function load_dprops(selected = []) {
    /*Loads in dynamic properties data into easy to use data

    */

    let data = {}
    
    //Get each dynamic property
    let prop_name_list = world.getDynamicPropertyIds();


    //Get data stored in each dprop
    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];
        let prop_data = world.getDynamicProperty(prop_name);

        if (prop_name.startsWith("l.")) { //list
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

        } else { //normal data type
            data[prop_name] = prop_data;
        }
        
        
    }
    //world.sendMessage(`${JSON.stringify(prop_name_list)} and DATA: ${JSON.stringify(data)}`);
    return data

}









export function save_dprops(data, clear = false) {
    /* Takes in data, and save it as a dynamic properties

    data: an object with all data you want to be stored inside. Can work with:
     - Set properties to (1) ints (2) strings (3) floats (4)

    */
    
     //Clears data (if enabled)
    if(clear) {
        clear_dprops();
    }
    
    //Clears all arrays stored in dprops. If the array still exists in data, it will be REMADE!
    if (!clear) {
        clear_dprop_lists();
    }

    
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
            
            //Clear previous instance (if app)
            try {
                let list_length = world.getDynamicProperty(`l.${prop_name}`);
                for (let j = 0; j < list_length; j++) {
                    world.setDynamicProperty(`l.${prop_name}.${j}`,undefined)
                }

            } catch {} //Means the list did not exist before this tick and is therefore no property to delete
            
            //Create the list "name" Setup: l.[name] = [length]
            world.setDynamicProperty(`l.${prop_name}`,`${prop_data.length}`);

            //For each data make an enttry Setup: l.[name].[index] = [value]
            for (let j = 0; j < prop_data.length; j++) {
                world.setDynamicProperty(`l.${prop_name}.${j}`,prop_data[j]);
            }
            
        
        } else if (prop_data == "delete") { //If meant to be deleted
            if (Array.isArray(prop_data)) {

            } else {
                world.setDynamicProperty(prop_name, undefined);
            }
        
        } else { //If normal data type
            world.setDynamicProperty(prop_name, prop_data);
        }
    }
}


function clear_dprops() {
    /* Clears all dprops saved in world
    */
    
    let prop_name_list = world.getDynamicPropertyIds();
    
    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];

        world.setDynamicProperty(prop_name, undefined);
    }

}

function clear_dprop_lists() {
    let prop_name_list = world.getDynamicPropertyIds();
    
    for (let i = 0; i < prop_name_list.length; i++) {
        let prop_name = prop_name_list[i];

        if (prop_name.startsWith("l.")) {
            world.setDynamicProperty(prop_name, undefined);
        }
    }
}