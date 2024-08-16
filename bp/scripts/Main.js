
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

    //Main Code
    data = example(data);




    //Save data
    ng.save_dp(world, "yeggs_name:", data)

    

}

system.runInterval(tick, 1);