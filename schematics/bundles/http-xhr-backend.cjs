'use strict';
/**
 * @license Angular v22.4.0-next.2+sha-43fa12d
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */
'use strict';

require('@angular-devkit/core');
require('node:path/posix');
var project_paths = require('./project_paths-CEexbl9C.cjs');
var migrations = require('@angular/compiler-cli/private/migrations');
var ts = require('typescript');
require('@angular/compiler-cli');
require('node:path');
var apply_import_manager = require('./apply_import_manager-utVE7ZGF.cjs');
var imports = require('./imports-CKV-ITqD.cjs');
require('@angular-devkit/schematics');
require('./project_tsconfig_paths-DaUdSee4.cjs');

const HTTP = '@angular/common/http';
const provideHttpClient = 'provideHttpClient';
const WITH_FETCH = 'withFetch';
const WITH_XHR = 'withXhr';
const WITH_REQUESTS_MADE_VIA_PARENT = 'withRequestsMadeViaParent';
const HTTP_PACKAGE = '@angular/common/http';
/**
 * Prior to v22, provideHttpClient() had a Xhr backend by default. In v22, the default was switched to a Fetch backend.
 * This migration adds the withXhr() option to any provideHttpClient() calls that do not already have either withFetch() or withXhr() specified,
 * to preserve the Xhr backend behavior. Calls with withRequestsMadeViaParent() are skipped, since they use the backend of the parent injector.
 */
class XhrBackendMigration extends project_paths.TsurgeFunnelMigration {
    config;
    constructor(config = {}) {
        super();
        this.config = config;
    }
    async analyze(info) {
        const replacements = [];
        const importManager = new migrations.ImportManager();
        for (const sourceFile of info.sourceFiles) {
            const walk = (node) => {
                const file = project_paths.projectFile(sourceFile, info);
                if (this.config.shouldMigrate && !this.config.shouldMigrate(file)) {
                    return;
                }
                const httpImports = imports.getNamedImports(sourceFile, HTTP);
                if (!httpImports) {
                    return;
                }
                const importSpecifier = imports.getImportSpecifier(sourceFile, HTTP, provideHttpClient);
                if (!importSpecifier) {
                    return;
                }
                node.forEachChild(walk);
                if (!ts.isCallExpression(node))
                    return;
                if (!ts.isIdentifier(node.expression))
                    return;
                if (node.expression.text !== 'provideHttpClient')
                    return;
                const withFetchNode = node.arguments.find((arg) => {
                    return (ts.isCallExpression(arg) &&
                        ts.isIdentifier(arg.expression) &&
                        arg.expression.text === WITH_FETCH);
                });
                const withXhrNode = node.arguments.find((arg) => {
                    return (ts.isCallExpression(arg) &&
                        ts.isIdentifier(arg.expression) &&
                        arg.expression.text === WITH_XHR);
                });
                // Requests are handed to the parent injector, so the backend is the one of the parent.
                // Combining `withXhr()` with `withRequestsMadeViaParent()` throws a configuration error.
                const withRequestsMadeViaParentNode = node.arguments.find((arg) => {
                    return (ts.isCallExpression(arg) &&
                        ts.isIdentifier(arg.expression) &&
                        arg.expression.text === WITH_REQUESTS_MADE_VIA_PARENT);
                });
                if (!withFetchNode && !withXhrNode && !withRequestsMadeViaParentNode) {
                    replacements.push(new project_paths.Replacement(project_paths.projectFile(sourceFile, info), new project_paths.TextUpdate({
                        position: node.arguments.pos,
                        end: node.arguments.pos,
                        toInsert: node.arguments.length ? 'withXhr(), ' : 'withXhr()',
                    })));
                    importManager.addImport({
                        exportModuleSpecifier: HTTP_PACKAGE,
                        exportSymbolName: WITH_XHR,
                        requestedFile: sourceFile,
                    });
                }
            };
            sourceFile.forEachChild(walk);
        }
        apply_import_manager.applyImportManagerChanges(importManager, replacements, info.sourceFiles, info);
        return project_paths.confirmAsSerializable({ replacements });
    }
    async combine(unitA, unitB) {
        const combined = [...unitA.replacements, ...unitB.replacements];
        return project_paths.confirmAsSerializable({ replacements: combined });
    }
    async globalMeta(data) {
        return project_paths.confirmAsSerializable(data);
    }
    async stats(data) {
        return project_paths.confirmAsSerializable({});
    }
    async migrate(data) {
        return { replacements: data.replacements };
    }
}

function migrate() {
    return async (tree) => {
        await project_paths.runMigrationInDevkit({
            tree,
            getMigration: () => new XhrBackendMigration(),
        });
    };
}

exports.migrate = migrate;
