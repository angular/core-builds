'use strict';
/**
 * @license Angular v22.4.0-next.2+sha-70ea353
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */
'use strict';

/**
 * Checks whether a file is the given path itself or is located inside of it.
 * @param fileName Normalized name of the file.
 * @param path Normalized path of a file or directory. An empty path contains every file.
 */
function isInPath(fileName, path) {
    const directory = path === '' || path.endsWith('/') ? path : `${path}/`;
    return fileName === path || fileName.startsWith(directory);
}

exports.isInPath = isInPath;
