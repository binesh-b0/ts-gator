import fs from "fs";
import path from "path";
import os from "os";

function getConfigPath():string {
    return path.join(os.homedir(),'.gatorconfig.json');
}

export type Config = {
    dbUrl:string;
    currentUserName:string;
}

export function setUser(name:string) {
    const oldConfig:Config = readConfig();
    const json ={
        db_url:oldConfig.dbUrl,
        current_user_name:name
    }
    fs.writeFileSync(getConfigPath(), JSON.stringify(json));    
    
}

function configFromJson(json:any):Config {
    if(!json.db_url || !json.current_user_name) {
        throw new Error("Invalid config file");
    }
    if(typeof json.db_url !== 'string' || typeof json.current_user_name !== 'string') {
        throw new Error("Invalid config file");
    }
    return {
        dbUrl: json.db_url,
        currentUserName: json.current_user_name
    }
}

export function readConfig():Config{
    const configString = fs.readFileSync(getConfigPath(), 'utf-8');
    const configJson = JSON.parse(configString);
    return configFromJson(configJson);
}