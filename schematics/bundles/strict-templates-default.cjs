'use strict';
/**
 * @license Angular v22.4.0-next.2+sha-cf127ef
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */
'use strict';

var jsonFile = require('./json-file-C4dQCkBP.cjs');
var project_tsconfig_paths = require('./project_tsconfig_paths-DaUdSee4.cjs');
require('node:path');
require('typescript');
require('node:os');
require('@angular-devkit/core');

/**
 * Migration that adds `strictTemplates: false` to `tsconfig.json` files.
 */
function migrate() {
    return async (tree) => {
        const { buildPaths, testPaths } = await project_tsconfig_paths.getProjectTsConfigPaths(tree, {
            angularBuildersOnly: true,
        });
        const allPaths = [...new Set([...buildPaths, ...testPaths])];
        for (const tsconfigPath of allPaths) {
            const json = new jsonFile.jsonFileExports.JSONFile(tree, tsconfigPath);
            const compilerOptions = json.get(['compilerOptions']);
            if (!compilerOptions ||
                typeof compilerOptions !== 'object' ||
                Object.keys(compilerOptions).length === 0) {
                continue;
            }
            const angularOptions = jsonFile.getResolvedAngularCompilerOptions(tree, tsconfigPath);
            if (angularOptions['strictTemplates'] !== undefined) {
                continue;
            }
            if (json.get(['angularCompilerOptions', 'strictTemplates']) === undefined) {
                json.modify(['angularCompilerOptions', 'strictTemplates'], false);
            }
        }
    };
}

exports.migrate = migrate;
