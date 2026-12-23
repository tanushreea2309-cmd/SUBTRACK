export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (req, res) => res.status(404).json({ error: 'Route not found' });

// Every error leaves the API as { error: "message" }.
export function errorHandler(err, req, res, next) {
  let status = err.status ?? 500;
  let message = err.message;

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === 'CastError' ? `Invalid ${e.path}` : e.message))
      .join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path === '_id' ? 'id' : err.path}`;
  }

  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }
  res.status(status).json({ error: message });
}
