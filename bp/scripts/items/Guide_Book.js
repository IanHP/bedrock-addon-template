import {world, system} from '@minecraft/server';
import * as ng from 'NaGen';
import * as nm from 'NaMath';

function give_guide(player) {

    //If player does not have guide tag, they are given tag and book 
    let tags = player.getTags();
    if(!tags.includes("yeggs_name:given_guide_book")) {
        player.addTag("yeggs_name:given_guide_book");
        
        let dim = player.dimension;
        world.structureManager.place("yeggs_name:guide_book", dim, player.location);
    }
}


function crafting_guide(player) {
    
    //if Player crafts book, they are given it
    let inv = new ng.inventory_manager(player);
    let op = inv.item_clear("yeggs_name:fake_guide_book", 1);

    if(op>0) {
        world.structureManager.place("fingermaps_gadgets:guide_book", dim, player.location); 
    }
}


export function book_tick(data) {
    
    let players = data.players;

    for(let i=0; i<players.length; i++) {
        let player = players[i];
        give_guide(player);
        crafting_guide(player);

    }

    return data;
}
