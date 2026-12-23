function sendSuccess(res, options) {
  const { statusCode = 200, message, data, meta } = options;
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...meta ? { meta } : {}
  });
}
export {
  sendSuccess
};
