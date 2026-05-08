const Resource = require('../models/Resource');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS } = require('../utils/responseCode');

const getAllResources = async (req, res) => {
  try {
    const resources = await Resource.find().sort({ createdAt: -1 });
    return sendSuccess(res, SUCCESS.OK.status, "Resources fetched successfully", resources, resources.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createResource = async (req, res) => {
  try {
    const resource = new Resource(req.body);
    const newResource = await resource.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Resource created successfully", newResource);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

module.exports = {
  getAllResources,
  createResource
};
