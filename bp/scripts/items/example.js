import {EquipmentSlot, ItemStack, world, system} from '@minecraft/server';
import * as ng from 'NaGen';
import * as nm from 'NaMath';


//example item used
world.afterEvents.itemUse.subscribe((item) => {
    let player = item.source;
    let item_stack = item.itemStack;

    if (item_stack.typeId === "minecraft:fishing_rod") {
        world.sendMessage("used");
        let inv = new ng.inventory_manager(player);
        let n = ng.block_fill({x:4,y:85,z:-59},{x:6,y:87,z:-57},undefined,"minecraft:diamond_block")
        ng.objpr(n);

    }
});






//example main function
export function example(data) {

    //Go through each player
    let player_list = data.players;

    for(let i = 0; i < player_list.length; i++) {
        let player = player_list[i];
        
        //See what is equipped (and see if it is the right item)
        let equip = player.getComponent("equippable");
        let item = equip.getEquipment("Head");

        try {
            var id = item.typeId;
        } catch {
            var id = undefined;
        }
        
        if(id == "minecraft:iron_helmet") {  
            //world.sendMessage("hello!")
            let inv = new ng.inventory_manager(player);
            //inv.item_give("minecraft:oak_planks", 17);

        }


        //see inventory
    }



    //Go through each instance of an entity
    let entities = data.entities;

    for(let i = 0; i < entities.length; i++) {
        let entity = entities[i];
    }
    
    return data;
}
