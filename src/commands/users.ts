import { clearUsers, createUser, getUserByName, getUsers } from "src/lib/queries/users";
import { readConfig, setUser } from "../config";

async function checkUserExists(name:string) {
    const result = await getUserByName(name);
    return !!result;
}

export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <name>`);
  }
  const userName = args[0];
if (!(await checkUserExists(userName))) {
    throw new Error("User doesnt exist");
}
  setUser(userName);
  console.log("User switched successfully!");
}


export async function handleRegisterUser(cmdName:string,...args:string[]) {
    if(args.length!==1){
        throw new Error('<name> is required');
    }
    const userName = args[0];
    if(await checkUserExists(userName)){
        throw new Error("User already exist");
    }
        const usr = await createUser(userName);
        console.log("User created :",usr)
        setUser(userName);
}

export async function handleReset() {
    await clearUsers();
    console.log("Deleted all user records");
}

export async function handleListUsers() {
    const users = await getUsers();
    const currentUserName = readConfig().currentUserName;
    console.log("Users:");
    for(const user of users){
        console.log(` * ${user.name} ${user.name===currentUserName?'(current)':'' }`)
    }
}