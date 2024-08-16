
//Import other items
import {example} from 'items/example';

//Import general stuff
import {world, system} from '@minecraft/server';
import * as ng from 'NaGen';
import * as nm from 'NaMath';




//TICK AND LOAD


function tick() {
    
    //Load data
    let data = ng.load_dp(world, "yeggs_name:")

    //get all players / entities / dimensions
    data = ng.get_all(data);

    //Main Code
    data = example(data);

    //Save data
    data = ng.clear_all(data);
    ng.save_dp(world, "yeggs_name:", data)

    

}

system.runInterval(tick, 1);