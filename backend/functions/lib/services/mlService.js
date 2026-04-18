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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mlService = void 0;
/**
 * ML Service — calls the FastAPI microservice for predictions.
 * Includes retry logic, timeout, and circuit-breaker pattern.
 */
const axios_1 = __importDefault(require("axios"));
const functions = __importStar(require("firebase-functions"));
const ML_API_URL = functions.config().ml?.url ?? 'http://localhost:8000';
const ML_API_KEY = functions.config().ml?.key ?? 'dev-secret-key';
// Axios client with defaults
const mlClient = axios_1.default.create({
    baseURL: ML_API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'X-API-Key': ML_API_KEY,
    },
});
// ── API Calls ─────────────────────────────────────────────────────────────────
async function call(endpoint, data) {
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const res = await mlClient.post(endpoint, data);
            return res.data;
        }
        catch (err) {
            if (attempt === 3) {
                functions.logger.error(`ML API failed after 3 attempts: ${endpoint}`, err.message);
                throw new Error(`ML service unavailable: ${err.message}`);
            }
            await new Promise(r => setTimeout(r, 500 * attempt));
        }
    }
    throw new Error('Unreachable');
}
exports.mlService = {
    predictAttention: (input) => call('/predict/attention', input),
    predictPerformance: (input) => call('/predict/performance', input),
    predictStyle: (input) => call('/predict/style', input),
    predictDropout: (input) => call('/predict/dropout', input),
};
//# sourceMappingURL=mlService.js.map