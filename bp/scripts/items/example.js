import {EquipmentSlot, ItemStack, world, system} from '@minecraft/server';
import * as ng from 'NaGen';
import * as nm from 'NaMath';


//example item used
world.afterEvents.itemUse.subscribe((item) => {
    let player = item.source;
    let item_stack = item.itemStack;

    if (item_stack.typeId === "fingermaps_gadgets:steam_cannon_vortex") {
        world.sendMessage("used");
    }
});






//example main function
export function example(data) {

    //Go through each player
    let player_list = world.getPlayers()

    for(let i = 0; i < player_list.length; i++) {
        let player = player_list[i];
        
        //See what is equipped (and see if it is the right item)
        let equip = player.getComponent("equippable");
        let item = equip.getEquipment("Mainhand");

        try {
            var id = item.typeId;
        } catch {
            var id = undefined;
        }
        
        if(id == "fingermaps_gadgets:steam_cannon") {  
        }
    }



    //Go through each instance of an entity
    let dim = world.getDimension("overworld");
    let entities = dim.getEntities({type:"fingermaps_gadgets:steam_cannon_charge"});

    for(let i = 0; i < entities.length; i++) {
        let entity = entities[i]; 
    }
    
    return data;
}
