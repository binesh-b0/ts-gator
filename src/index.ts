import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";
import { handleFollow, handleFollowing, handleUnfollow } from "./commands/follow";
import { handleAddFeed, handleBrowse, handleFeeds, handlerAgg } from "./commands/rss";

import { handleListUsers, handleRegisterUser, handleReset, handlerLogin, } from "./commands/users";
import { middlewareLoggedIn } from "./login_middleware";

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);
  const commandsRegistry: CommandsRegistry = {};

  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry,"register",handleRegisterUser);
  registerCommand(commandsRegistry,"reset",handleReset)
  registerCommand(commandsRegistry,"users",handleListUsers)
  registerCommand(commandsRegistry,"agg",handlerAgg);
  registerCommand(commandsRegistry,"addfeed",middlewareLoggedIn(handleAddFeed));
  registerCommand(commandsRegistry,"feeds",handleFeeds);
  registerCommand(commandsRegistry,"follow",middlewareLoggedIn(handleFollow))
  registerCommand(commandsRegistry,"following",middlewareLoggedIn(handleFollowing))
  registerCommand(commandsRegistry,"unfollow",middlewareLoggedIn(handleUnfollow))
  registerCommand(commandsRegistry,"browse",middlewareLoggedIn(handleBrowse))


  try {
    await runCommand(commandsRegistry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${err}`);
    }
    process.exit(1);
  }
  process.exit(0)
}

main();
