// src/errors/conflict.error.js
import HttpError from './http-error.js';

class ConflictError extends HttpError {
    constructor(message = 'Conflict') {
        super(message, 409);
    }
}

export default ConflictError;