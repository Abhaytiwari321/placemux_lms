const Resource = require('../models/Resource');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

const getAllResources = async (req, res) => {
  try {
    const { fields } = req.query;
    let query = {};
    if (req.user && req.user.role === 'student') {
      query = { 
        $or: [
          { publishToAll: true },
          { batch: req.user.batch }
        ]
      };
    }
    
    let dbQuery = Resource.find(query).sort({ createdAt: -1 });
    if (fields) {
      dbQuery = dbQuery.select(fields.split(',').join(' '));
    }
    const resources = await dbQuery;
    return sendSuccess(res, SUCCESS.OK.status, "Resources fetched successfully", resources, resources.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Resource not found", "RESOURCE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Resource fetched successfully", resource);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createResource = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishResources permission can create resources
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishResources)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to publish resources', 'FORBIDDEN');
    }

    const resource = new Resource(req.body);
    const newResource = await resource.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Resource created successfully", newResource);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const updateResource = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishResources permission can update
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishResources)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to edit resources', 'FORBIDDEN');
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Resource not found", "RESOURCE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Resource updated successfully", resource);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const deleteResource = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishResources permission can delete
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishResources)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to delete resources', 'FORBIDDEN');
    }

    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Resource not found", "RESOURCE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Resource deleted successfully");
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  getAllResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource
};
