/**
 * @file expo-file-system.ts
 * @description Files that exist only in the memory of a test.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __mocks__/expo-file-system
 */
/** Full paths of all files. */
export const files = new Set<string>();

const join = (parts: (string | { uri: string })[]) =>
  parts.map((part) => (typeof part === 'string' ? part : part.uri)).join('/');

class Entry {
  readonly uri: string;

  constructor(...parts: (string | { uri: string })[]) {
    this.uri = join(parts);
  }

  get name() {
    return this.uri.split('/').at(-1) ?? '';
  }
}

export class Directory extends Entry {
  create = () => undefined;

  get exists() {
    return this.list().length > 0;
  }

  list(): Directory[] {
    const inside = [...files].filter((path) => path.startsWith(`${this.uri}/`));
    const names = new Set(inside.map((path) => path.slice(this.uri.length + 1).split('/')[0]));
    return [...names].map((name) => new Directory(this, name ?? ''));
  }

  delete() {
    for (const path of files) {
      if (path === this.uri || path.startsWith(`${this.uri}/`)) files.delete(path);
    }
  }
}

export class File extends Entry {
  static downloadFileAsync = jest.fn(async (_url: string, file: File) => {
    files.add(file.uri);
    return file;
  });
}

export const Paths = { document: { uri: 'file:///documents' } };
