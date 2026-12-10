// Build-time helper: does public/shots/<name>.webp exist?
import fs from 'node:fs';
import path from 'node:path';
export const hasShot = (name: string) => fs.existsSync(path.join(process.cwd(), 'public/shots', `${name}.webp`));
