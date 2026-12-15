import { spawn } from 'node:child_process';

export interface ShellDriver {
  /** Runs a command with `sh -c`, its output shown as it comes; resolves with its exit code. */
  run: (command: string) => Promise<number>;
}

/** The only code of the pipeline that starts processes. */
export function createShellDriver(settings: { workingDirectory: string }): ShellDriver {
  return Object.freeze({
    run(command: string): Promise<number> {
      return new Promise((resolve) => {
        const child = spawn('sh', ['-c', command], { cwd: settings.workingDirectory, stdio: 'inherit' });
        child.on('error', (error) => {
          // A command that cannot start is a failed step, reported like any other failure.
          console.error(error);
          resolve(1);
        });
        child.on('close', (exitCode) => {
          resolve(exitCode ?? 1);
        });
      });
    },
  });
}
