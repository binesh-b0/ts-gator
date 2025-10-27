import { CommandHandler } from "./commands/commands";
import { readConfig } from "./config";
import { getUserByName } from "./lib/queries/users";
import { User } from "./schema";

type UserCommandHandler = (
    cmdName: string,
    user: User,
    ...args: string[]
) => Promise<void>;


export type middlewareLoggedIn = (handler: UserCommandHandler) => CommandHandler

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
    return async (cmdName, ...args) => {
        const { currentUserName } = readConfig();
        if (!currentUserName) {
            throw new Error("No current user. Run register/login first.");
        }
        const user = await getUserByName(currentUserName);
        if (!user) {
            throw new Error(`User ${currentUserName} not found`);
        }
        await handler(cmdName, user, ...args);
    };
}