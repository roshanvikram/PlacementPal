// Seeds a MongoDB Atlas database without pasting the password into a command.
// Usage: npm --prefix server run seed:atlas
// Asks for the Atlas host, user and password (hidden), URL-encodes the password,
// then runs the normal seed script against that database.
import { spawn } from 'node:child_process';
import readline from 'node:readline';

function ask(question, { hidden = false, fallback = '' } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Print the prompt, then swallow echoed keystrokes.
      rl._writeToOutput = (s) => {
        if (s.includes(question)) rl.output.write(s);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim() || fallback);
    });
  });
}

const host = await ask('Atlas host [cluster0.0zbxtvm.mongodb.net]: ', { fallback: 'cluster0.0zbxtvm.mongodb.net' });
const user = await ask('Database user [roshanvikram26_db_user]: ', { fallback: 'roshanvikram26_db_user' });
const password = await ask('Database password (hidden): ', { hidden: true });
if (!password) {
  console.error('❌ No password entered');
  process.exit(1);
}

const uri = `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}/placementpal?retryWrites=true&w=majority&appName=Cluster0`;
console.log(`Seeding ${host}/placementpal …`);

const child = spawn(process.execPath, ['scripts/seed.js'], { stdio: 'inherit', env: { ...process.env, MONGODB_URI: uri } });
child.on('exit', (code) => process.exit(code ?? 1));
