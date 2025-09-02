"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFunctionalTestsCLI = exports.generatePageObjectCLI = exports.EnvironmentConfig = exports.TestSetup = exports.NavigationHelper = exports.TestScenarioGenerator = exports.PageObjectGenerator = void 0;
// Export all generators
var PageObjectGenerator_1 = require("./generators/PageObjectGenerator");
Object.defineProperty(exports, "PageObjectGenerator", { enumerable: true, get: function () { return PageObjectGenerator_1.PageObjectGenerator; } });
var TestScenarioGenerator_1 = require("./generators/TestScenarioGenerator");
Object.defineProperty(exports, "TestScenarioGenerator", { enumerable: true, get: function () { return TestScenarioGenerator_1.TestScenarioGenerator; } });
var NavigationHelper_1 = require("./generators/NavigationHelper");
Object.defineProperty(exports, "NavigationHelper", { enumerable: true, get: function () { return NavigationHelper_1.NavigationHelper; } });
var TestSetup_1 = require("./utils/TestSetup");
Object.defineProperty(exports, "TestSetup", { enumerable: true, get: function () { return TestSetup_1.TestSetup; } });
var EnvironmentConfig_1 = require("./utils/EnvironmentConfig");
Object.defineProperty(exports, "EnvironmentConfig", { enumerable: true, get: function () { return EnvironmentConfig_1.EnvironmentConfig; } });
// Export types
__exportStar(require("./types"), exports);
// Export CLI functions for programmatic use
var generatePageObject_1 = require("./cli/generatePageObject");
Object.defineProperty(exports, "generatePageObjectCLI", { enumerable: true, get: function () { return generatePageObject_1.generatePageObjectCLI; } });
var generateFunctionalTests_1 = require("./cli/generateFunctionalTests");
Object.defineProperty(exports, "generateFunctionalTestsCLI", { enumerable: true, get: function () { return generateFunctionalTests_1.generateFunctionalTestsCLI; } });
//# sourceMappingURL=index.js.map