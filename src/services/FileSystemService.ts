/**
 * File system operations abstraction
 */

import * as fs from "fs";
import * as path from "path";

/**
 * Interface for file system operations
 */
export interface IFileSystemService {
  exists(path: string): boolean;
  readFile(path: string, encoding?: BufferEncoding): string;
  writeFile(path: string, content: string): void;
  readDir(dirPath: string, options?: { recursive?: boolean }): string[];
  removeDir(dirPath: string): void;
  mkDir(dirPath: string, options?: { recursive?: boolean }): void;
  stat(path: string): fs.Stats;
  isAbsolute(path: string): boolean;
  resolve(...paths: string[]): string;
  join(...paths: string[]): string;
  dirname(path: string): string;
  basename(path: string): string;
}

/**
 * Implementation of file system service using Node.js fs module
 */
export class FileSystemService implements IFileSystemService {
  exists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }

  readFile(filePath: string, encoding: BufferEncoding = "utf-8"): string {
    return fs.readFileSync(filePath, encoding);
  }

  writeFile(filePath: string, content: string): void {
    fs.writeFileSync(filePath, content, "utf-8");
  }

  readDir(
    dirPath: string,
    options?: { recursive?: boolean }
  ): string[] {
    return fs.readdirSync(dirPath, options) as string[];
  }

  removeDir(dirPath: string): void {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }

  mkDir(dirPath: string, options?: { recursive?: boolean }): void {
    fs.mkdirSync(dirPath, options);
  }

  stat(filePath: string): fs.Stats {
    return fs.statSync(filePath);
  }

  isAbsolute(filePath: string): boolean {
    return path.isAbsolute(filePath);
  }

  resolve(...paths: string[]): string {
    return path.resolve(...paths);
  }

  join(...paths: string[]): string {
    return path.join(...paths);
  }

  dirname(filePath: string): string {
    return path.dirname(filePath);
  }

  basename(filePath: string): string {
    return path.basename(filePath);
  }
}