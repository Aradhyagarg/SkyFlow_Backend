const axios = require('axios');
const { StatusCodes } = require('http-status-codes');
const { ServerConfig } = require('../config');
const AppError = require('../utils/errors/app-error');
const { ErrorResponse } = require('../utils/common');

async function checkAuth(req, res, next) {
    try {
        const token = req.headers['x-access-token'];
        if(!token) {
            ErrorResponse.message = 'Authentication token missing';
            ErrorResponse.error = new AppError(['Missing JWT token in headers'], StatusCodes.UNAUTHORIZED);
            return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
        }
        
        const response = await axios.get(`${ServerConfig.AUTH_SERVICE}/api/v1/users/authenticate`, {
            headers: {
                'x-access-token': token
            }
        });
        
        if(response.data && response.data.success) {
            req.user = response.data.data.userId;
            next();
        } else {
            ErrorResponse.message = 'Authentication failed';
            ErrorResponse.error = new AppError(['Invalid token'], StatusCodes.UNAUTHORIZED);
            return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
        }
    } catch(error) {
        ErrorResponse.message = 'User is not authenticated';
        const statusCode = error.response ? error.response.status : StatusCodes.UNAUTHORIZED;
        const explanation = (error.response && error.response.data) 
            ? (error.response.data.error?.explanation || error.response.data.message || 'Invalid JWT token')
            : (error.message || 'Something went wrong during auth call');
        ErrorResponse.error = new AppError(Array.isArray(explanation) ? explanation : [explanation], statusCode);
        return res.status(statusCode).json(ErrorResponse);
    }
}

module.exports = {
    checkAuth
};
