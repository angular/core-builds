'use strict';
/**
 * @license Angular v22.4.0-next.2+sha-655dbde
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
            // Extended diagnostics only run with `strictTemplates`, and configuring them without it is a
            // compilation error (NG4003). An unset `strictTemplates` is treated as disabled, which only
            // works because migrations of the same version run in alphabetical order: the
            // `strict-templates-default` migration runs after this one and sets `strictTemplates: false`
            // when it isn't set.
            if (jsonFile.getResolvedAngularCompilerOptions(tree, tsconfigPath)['strictTemplates'] !== true) {
                continue;
            }
            json.modify(['angularCompilerOptions', 'extendedDiagnostics', 'checks', 'nullishCoalescingNotNullable'], 'suppress');
            json.modify(['angularCompilerOptions', 'extendedDiagnostics', 'checks', 'optionalChainNotNullable'], 'suppress');
        }
    };
}

exports.migrate = migrate;
