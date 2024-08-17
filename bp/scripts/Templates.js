
import {world, system} from '@minecraft/server';
import * as ng from 'NaGen';
import * as nm from 'NaMath';

// These are some templates for types of code used frequently


function TableOfContents__() {
    //This is everything included in this file

    // Code that runs for all entities of a type
    run_for_all_entities(data)

    // Code that runs for all players of a type
    run_for_all_players(data)

    // All before / after events
    run_if_player_using(data)



}



function run_for_all_entities(data) {

    //Go through each instance of robot
    let entities = getEntityType("[ID OF ENTITY]")

    for(let i = 0; i < entities.length; i++) {
        let entity = entities[i];
        const dim = entity.dimension;

        //Get Dynamic Property data
        let edat = ng.load_dp(entity, "yeggs_name:");

        //Other code
        

        //Save Dynamic Property data
        ng.save_dp(entity, "yeggs_name:", edat);
    }
    return data;
}




function run_for_all_players(data) {

    //go through every player
    let players = data.players;

    for(let i = 0; i < players.length; i++) {
        let player = players[i];
        const dim = player.dimension;

        //Get Dyamic Property data
        let edat = ng.load_dp(player, "yeggs_name:category_");

        //Other code
        

        //Save Dynamic Property data
        ng.save_dp(player, "yeggs_name:category_", edat);
    }
    return data;
}




function run_if_player_using(data) {
    // ! This would be put inside of the upper one, in the 'other code' section

    //Get what player is wearing / holding
    let inv = new ng.inventory_manager(player);
    let item = inv.item_get(36) //36 = off, 37 = boots, 38 = legs, 39 = chest, 40 = helmet, 41 = mainhand

    //check what is being held
    let item_id = undefined;
    try {
        item_id = item.typeId;
    } catch {}

    //If wearing
    if(id == "fingermaps_gadgets:helicopter_pack") {


    //If not wearing
    } else {
        //reset all data here. DPs, and effects that may be given
    }
}



function before_after_events() {

    //Before an entity is killed
    world.beforeEvents.entityRemove.subscribe((removedEntity) => {
        
        //Remove entity: https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/entityremovebeforeevent?view=minecraft-bedrock-stable 
        let entity = removedEntity.removedEntity;

        if(entity.typeId =="yeggs_name:entity_type") {
            //code in here
        }
    });


    //After an item is used
    world.afterEvents.itemUse.subscribe((item) => {
    
        //item: https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/itemuseafterevent?view=minecraft-bedrock-stable 
        let player = item.source;
        let item_stack = item.itemStack;
    
        if (item_stack.typeId === "item_name:item_id") {
        }
    });    



}