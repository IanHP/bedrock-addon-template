import {world, system} from '@minecraft/server';


export function setup_scoreboard(necessary_scoreboard = []) {
    /* Should run on load, ensures that all scoreboards that you
    will be putting data into are setup with the right name.
    
    This will also allow for data to be setup correctly (specifically lists)
    as data reads setup scoreboards to initilize variables

    IMPORTANT NOTE: this is not really necessary, as scoreboards will be setup by save.
    To do it that way make sure to: 
     -Initilize all variables (especially lists) only if they DONT exist after
     scoreboard load is run. This makes sure data isnt cleared.
    
    
    Arguments:
     - Necessary Scoreboard: list of all scoreboard names
        * If it is an array, it must have :array suffix
        * Do NOT add the data: prefix
        * Do not need to add main. That is autoamtically setup
        * Ex: necessary_scoreboard = ["snowball:array","snowball","main"]

    */
    necessary_scoreboard.push("main");

    //Gets all scoreboards currently setup
    let real_scoreboard_list = world.scoreboard.getObjectives();

    //Gets their IDs
    for (let i = 0; i < real_scoreboard_list.length; i++) {
        real_scoreboard_list[i] = real_scoreboard_list[i].id;
    }

    //Goes through each necessary scoreboard and checks if it is added. If not, it is added
    for (let i = 0; i < necessary_scoreboard.length; i++) {
        if (!real_scoreboard_list.includes(`data:${necessary_scoreboard[i]}`)) {
            world.scoreboard.addObjective(`data:${necessary_scoreboard[i]}`);
 
        }
    }
}





export function load_scoreboard(selected=[]) {
    /*Loads in scoreboard data into easy to use data

    Should run at the start of script (start of tick / start of event)

    Arguments: 
     - 'selected' list (optional): which scoreboards should be imported
        * Do not include data: / :array
        * Is not required. If not input, all scoreboards are imported.
    Outputs: 'data' object

    TO DO: (probably never, since this is being relagated, but ill keep it)
     - Allow for saving and loading of entity scores (not just fake players)
        * Idea: subcomponents style can have an alternative form where UUID replaces fake name
          Then when it is turned into scoreboard, it will see it is a UUID, then grab attached entity and give it score
          To turn back into data, it will detect that is player and then set UUID instead.
          Would only be allowed for subcomponent style (cant go in main, cant be in lists)
          Maybe just UUID (do not need to grab actual entity) is fine? Dont know how MC looks at scoreboard unit names. 
          Also, if scoreboards require actual entity data to get / to set, then make sure it doesnt crash if entity doesnt exist

    */
    const objective_list = world.scoreboard.getObjectives();

    let data = {};

    //For every scoreboard with data: prefix, load it into data
    for (let i = 0; i < objective_list.length; i++) {
         
        //Checks if it starts with 'data:'
        let id = objective_list[i].id;

         if (id.startsWith("data:")) {
            let key = id.slice(5);  
            
            //Gets rid of the :array for list scoreboards
            let mod_key = key  
            if (mod_key.endsWith(":array")) {
                mod_key = mod_key.slice(0,-6)    
            }
            
            //Check if it selected (if option enabled)
            if (selected.includes(mod_key) || selected.length == 0) {
                
                //loads in all scores saved
                let scores = objective_list[i].getScores();
                
                //Option 0: If there are none, put in a placeholder
                if (scores.length == 0) {
                    
                    if (key.endsWith(":array")) {
                        key = key.slice(0,-6);
                        data[key] = [];
                    } else {
                        data[key] = 0;
                    }
                
                //Option 1: If it is main, store as its standalone property
                } else if (key == "main") {
                    
                    for (let j = 0; j < scores.length; j++) {

                        let score_key = scores[j].participant.displayName;
                        let score_value = scores[j].score;
                        
                        data[score_key] = score_value;
                    }
                
                //Option 3: If it is stored with array name, make a list of ints property in data
                } else if (key.endsWith(":array")) {
                    key = key.slice(0,-6)  
                    data[key] = [];
                    let key_list = []; //list of all scores keys in the scoreboard
                    let value_list = []; //list of all scores values in the scoreboard
                    
                    //Goes through each score and:
                    for (let j = 0; j < scores.length; j++) {
                        
                        //Grabs key / value. (Note: key has a . in front since score names cant be just ints)
                        let score_key = scores[j].participant.displayName;
                        score_key = score_key.slice(1,);
                        let score_value = scores[j].score;
                        
                        //Makes data property have enough slots for values and stores keys/values
                        data[key].push("");
                        key_list.push(score_key);
                        value_list.push(score_value);
                    }

                    //For each key/value pair, it will store it in the correct index of data property based on key number
                    for (let j = 0; j < key_list.length; j++) {
                        let index = Number(key_list[j]);

                        data[key][index] = value_list[j];

                    }
                
                //Option 3: the 'catch all' where scoreboard name will = property name, and each subname is subproperty
                } else {
                    data[key] = {};
                    for (let j = 0; j < scores.length; j++) {
                        let score_key = scores[j].participant.displayName;
                        let score_value = scores[j].score;  

                        data[key][score_key] = score_value;
                    }
                }
            }
        }
    }

    return data;
}









export function save_scoreboard(data) {
    /*Will take in data, and save it as a scoreboard

    Should be run at the end of a script (means end of tick / end of event)

    Can store 3 types of data:
    1) Integer data that is stored as a straight parameter of data Ex: data.test1 = 1
        Conditions:
         - Name of parameter must be legal 'fake player' name.
         - Data type stored must be an integer
         - This must be initilized in the code (let data.test1 = 1)
    2) Integer data that is stored as subparameters of data Ex: data.test2.ab = 1 / data.test2.dc = 10
        Conditions
         - Name of parameter must be legal scoreboard name
         - Name of subparameter must be a legal fake player name
         - Data type stored must be an integer
         - This must be initilized in the code
    3) List of integers data that is stored as a straight parameter of data. Ex: data.test3 = [1,2,3]
        Conditions
         - Name of parameter must be legal scoreboard name
         - Data type must be a basic list of integers
         - This does not need to be initilized. Setup as a list by load
    */
    
    let scoreboard_list = []
    let scoreboard_data_list = []

    //Reads through data and gets each property, and what is stored in it
    for (var prop in data) {
        if (Object.prototype.hasOwnProperty.call(data, prop)) {
            scoreboard_list.push(`data:${prop}`);
            scoreboard_data_list.push(data[prop]);
        }
    }


    //get list of scoreboards
    let real_scoreboard_list = world.scoreboard.getObjectives();
    
    for (let i = 0; i < real_scoreboard_list.length; i++) {
        real_scoreboard_list[i] = real_scoreboard_list[i].id;
    }


    //Goes through the list of data stored and:
    for (let i = 0; i < scoreboard_list.length; i++) {

        //Gets data stored in this property
        let scoreboard_id = scoreboard_list[i];
        let scoreboard_data = scoreboard_data_list[i];

        //Option 1
        if (typeof scoreboard_data === 'number') {

            //If data:main DNE, create it
            if (!real_scoreboard_list.includes("data:main")) {
                world.scoreboard.addObjective("data:main");
            }

            //Save it in this object
            let scoreboard = world.scoreboard.getObjective("data:main");
                scoreboard.setScore(scoreboard_id.slice(5),scoreboard_data);
        
        
        //Option 3
        } else if (Array.isArray(scoreboard_data)) {
            
            //delete scoreboard and make it again
            if (real_scoreboard_list.includes(`${scoreboard_id}:array`)) {
                world.scoreboard.removeObjective(`${scoreboard_id}:array`);
            }
            let scoreboard = world.scoreboard.addObjective(`${scoreboard_id}:array`);

            //Put each data point in
            for (let j = 0; j < scoreboard_data.length; j++) {
                scoreboard.setScore(`.${j}`,scoreboard_data[j]);
            }
        
        
        //Option 2
        } else if (typeof scoreboard_data === 'object') {
                
            //If the scoreboard does NOT exist
            if (!real_scoreboard_list.includes(scoreboard_id)) {
                world.scoreboard.addObjective(scoreboard_id);
            }

            //Open scoreboard
            let scoreboard = world.scoreboard.getObjective(scoreboard_id);

            //Save valuess
            for (var score_name in scoreboard_data) {
                if (Object.prototype.hasOwnProperty.call(scoreboard_data, score_name)) {
                    scoreboard.setScore(score_name, scoreboard_data[score_name])
                }
            }
        }
    }
}