import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const isWin = process.platform === 'win32';

function findJavaHome() {
  const adoptium = 'C:\\Program Files\\Eclipse Adoptium';
  if (isWin && existsSync(adoptium)) {
    const jdk21 = readdirSync(adoptium).filter((d) => d.startsWith('jdk-21')).sort().at(-1);
    if (jdk21) return join(adoptium, jdk21);
  }
  return process.env.JAVA_HOME || '';
}

function findAndroidHome() {
  if (process.env.ANDROID_HOME && existsSync(process.env.ANDROID_HOME)) return process.env.ANDROID_HOME;
  if (process.env.ANDROID_SDK_ROOT && existsSync(process.env.ANDROID_SDK_ROOT)) return process.env.ANDROID_SDK_ROOT;
  const localSdk = process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Android', 'Sdk');
  if (localSdk && existsSync(localSdk)) return localSdk;
  return '';
}

function run(cmd, args, cwd, env) {
  const res = spawnSync(cmd, args, { cwd, stdio: 'inherit', env, shell: isWin });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const javaHome = findJavaHome();
const androidHome = findAndroidHome();
const env = { ...process.env };
if (javaHome) {
  env.JAVA_HOME = javaHome;
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === 'path') || 'PATH';
  env[pathKey] = `${join(javaHome, 'bin')}${isWin ? ';' : ':'}${env[pathKey] || ''}`;
}
if (androidHome) {
  env.ANDROID_HOME = androidHome;
  env.ANDROID_SDK_ROOT = androidHome;
}

run('npm', ['--prefix', 'frontend', 'run', 'cap:sync'], root, env);
const gradleCmd = isWin ? 'gradlew.bat' : './gradlew';
run(gradleCmd, ['assembleDebug'], resolve(root, 'frontend/android'), env);
console.log(`\nAPK sẵn sàng tại: ${resolve(root, 'frontend/android/app/build/outputs/apk/debug/app-debug.apk')}`);
