const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";

export const log = {
  info: (msg: string) => console.log(`${CYAN}\u2139${RESET} ${msg}`),
  ok: (msg: string) => console.log(`${GREEN}\u2713${RESET} ${msg}`),
  warn: (msg: string) => console.log(`${YELLOW}\u26A0${RESET} ${msg}`),
  error: (msg: string) => console.error(`${RED}\u2717${RESET} ${msg}`),
  step: (name: string, msg: string) =>
    console.log(`${BOLD}${name}${RESET} ${DIM}${msg}${RESET}`),
  header: (msg: string) => console.log(`\n${BOLD}${msg}${RESET}`),
};
